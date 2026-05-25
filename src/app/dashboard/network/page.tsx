"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle, Users } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Input } from "@/components/ui/Input";
import { Pagination } from "@/components/ui/Pagination";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import { getStartChatFeedback } from "@/lib/messaging";
import type { User } from "@/lib/types";

export default function NetworkPage() {
  const { token } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [perPage, setPerPage] = useState(20);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pendingUsers, setPendingUsers] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (!token) return;

    api.getChatRequests(token, "outgoing").then(({ data }) => {
      const pending: Record<number, boolean> = {};
      data.forEach((request) => {
        pending[request.recipient.id] = true;
      });
      setPendingUsers(pending);
    });
  }, [token]);

  useEffect(() => {
    setPage(1);
  }, [query]);

  useEffect(() => {
    if (!token) return;

    setLoading(true);
    const params: Record<string, string> = { page: String(page) };
    if (query) params.q = query;

    api
      .getUsers(token, params)
      .then(({ data, meta }) => {
        setUsers(data);
        setTotalPages(meta.total_pages);
        setTotalCount(meta.total_count);
        setPerPage(meta.per_page);
      })
      .finally(() => setLoading(false));
  }, [token, query, page]);

  const startChat = async (userId: number) => {
    if (!token) return;
    setFeedback(null);

    try {
      const result = await api.createDirectChat(token, userId);
      const outcome = getStartChatFeedback(result);

      if (outcome.chat) {
        router.push(`/dashboard/chat?chatId=${outcome.chat.id}`);
        return;
      }

      if (result.status === "request_sent" || result.status === "request_pending") {
        setPendingUsers((prev) => ({ ...prev, [userId]: true }));
        setFeedback(outcome.message);
        return;
      }

      if (result.status === "request_incoming") {
        setFeedback(
          `${result.message || "They sent you a chat request."} Open Messages to accept it.`
        );
        return;
      }

      setFeedback(outcome.message);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Unable to start chat");
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-6">
          <div>
            <h1 className="text-2xl font-bold">Explore Network</h1>
            {!loading && totalCount > 0 && (
              <p className="text-sm text-slate-500 mt-1">{totalCount} members in your network</p>
            )}
          </div>
        </div>

        <Input
          placeholder="Search by name, skills, company..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mb-4"
        />

        {feedback && (
          <div className="mb-4 rounded-xl border border-brand-primary/20 bg-brand-primary/5 px-4 py-3 text-sm text-slate-700 dark:text-slate-300">
            {feedback}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : users.length === 0 ? (
          <Card className="p-12 text-center">
            <Users className="w-12 h-12 mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500">
              {query ? "No members match your search" : "No members found"}
            </p>
          </Card>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 gap-4">
              {users.map((user) => (
                <Card key={user.id} hover className="p-5">
                  <div className="flex items-start gap-4">
                    <Avatar
                      name={user.full_name}
                      src={user.profile_photo_url}
                      size="lg"
                      online={user.online_status === "online"}
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold">{user.full_name}</h3>
                      <p className="text-sm text-slate-500 capitalize">
                        {user.role}
                        {user.batch_year ? ` · ${user.batch_year}` : ""}
                      </p>
                      {user.current_company && (
                        <p className="text-sm text-brand-primary mt-1">
                          {user.current_position} at {user.current_company}
                        </p>
                      )}
                      {user.skills && user.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {user.skills.slice(0, 3).map((skill) => (
                            <span
                              key={skill}
                              className="px-2 py-0.5 text-xs rounded-full bg-slate-100 dark:bg-slate-800"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => startChat(user.id)}
                      className="p-2 rounded-xl hover:bg-brand-primary/10 text-brand-primary transition-colors disabled:opacity-50"
                      title={pendingUsers[user.id] ? "Request pending" : "Send message"}
                      disabled={pendingUsers[user.id]}
                    >
                      <MessageCircle className="w-5 h-5" />
                    </button>
                  </div>
                </Card>
              ))}
            </div>

            <Pagination
              currentPage={page}
              totalPages={totalPages}
              totalCount={totalCount}
              perPage={perPage}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
