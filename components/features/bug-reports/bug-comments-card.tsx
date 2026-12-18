"use client";

import { useState } from "react";
import { Loader2Icon, MessageSquareIcon, SendIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import type { BugReportDetail } from "@/hooks/use-bug-reports";
import { useAddCommentMutation } from "@/hooks/use-verification";

type CommentItem = NonNullable<BugReportDetail>["comments"][number];

export function BugCommentsCard({
  bugReportId,
  comments,
}: {
  bugReportId: string;
  comments: CommentItem[];
}) {
  const [content, setContent] = useState("");
  const addCommentMutation = useAddCommentMutation(bugReportId);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!content.trim()) return;
    const result = await addCommentMutation.mutateAsync(content);
    if (result.ok) {
      setContent("");
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <MessageSquareIcon className="size-4 text-muted-foreground" />
          <CardTitle className="text-base">
            Discussion &amp; Findings ({comments.length})
          </CardTitle>
        </div>
        <CardDescription>
          Collaborate on reproduction, investigation findings, and fix
          verification.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {comments.length === 0 ? (
          <p className="text-sm text-muted-foreground">No comments yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {comments.map((comment) => (
              <div
                key={comment.id}
                className="flex flex-col gap-2 rounded-lg border p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">
                      {comment.user.name}
                    </span>
                    <Badge variant="secondary">{comment.user.role}</Badge>
                  </div>
                  <span
                    className="text-xs text-muted-foreground"
                    suppressHydrationWarning
                  >
                    {new Date(comment.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="whitespace-pre-wrap text-sm">{comment.content}</p>
              </div>
            ))}
          </div>
        )}

        <Separator />

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="bug-comment">Add a comment</FieldLabel>
              <Textarea
                id="bug-comment"
                rows={3}
                placeholder="Share investigation notes or verification feedback..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                disabled={addCommentMutation.isPending}
              />
            </Field>
          </FieldGroup>
          <div className="flex justify-end">
            <Button
              type="submit"
              size="sm"
              disabled={!content.trim() || addCommentMutation.isPending}
            >
              {addCommentMutation.isPending ? (
                <Loader2Icon
                  className="animate-spin"
                  data-icon="inline-start"
                />
              ) : (
                <SendIcon data-icon="inline-start" />
              )}
              Post comment
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
