import { IdVerificationForm } from "@/components/id-verification-form";

export default function IdentityVerificationPage() {
  return (
    <section className="mx-auto w-full max-w-2xl space-y-6">
      <div className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">
          Account verification
        </p>
        <h1 className="text-3xl font-semibold">Verify your identity</h1>
        <p className="text-muted-foreground">
          Upload a Philippine National ID or driver’s license and a current
          selfie. We’ll compare the faces. This check does not verify that the
          document is authentic.
        </p>
      </div>
      <IdVerificationForm />
    </section>
  );
}
