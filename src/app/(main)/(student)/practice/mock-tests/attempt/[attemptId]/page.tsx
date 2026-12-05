import { MockTestRunner } from "@/webcomponents/student/mock-tests/MockTestRunner";

export default async function MockTestAttemptPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;
  return <MockTestRunner attemptId={attemptId} />;
}
