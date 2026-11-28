import { Link } from "react-router";
import { ArrowLeft, ShieldCheck } from "lucide-react";

const policySections = [
  {
    title: "1. About this policy",
    content: (
      <>
        <p>
          This Privacy Policy explains how Negros Oriental State University (NORSU),
          through the office responsible for this service, collects, uses, stores,
          discloses, and protects personal information submitted through the NORSU
          Order of Payment and Student Assessment forms.
        </p>
        <p>
          This notice is based on generally accepted privacy principles and the
          Philippine Data Privacy Act of 2012 (Republic Act No. 10173). It should be
          reviewed and approved by the university&apos;s Data Protection Officer or
          legal counsel before publication.
        </p>
      </>
    ),
  },
  {
    title: "2. Information we collect",
    content: (
      <>
        <p>Depending on the form and service requested, we may collect:</p>
        <ul>
          <li>Name, office, college, agency, or project name</li>
          <li>Position or designation, email address, contact number, and address</li>
          <li>Student number, course, academic term, school year, and semester</li>
          <li>Request type, membership or payment-detail selections, and amount</li>
          <li>Supporting documents uploaded with an Order of Payment request</li>
          <li>Reference numbers, submission dates, processing status, and staff notes</li>
          <li>Technical and security information needed to operate the service</li>
        </ul>
        <p>
          Please do not submit passwords, payment-card numbers, authentication tokens,
          or other information that the forms do not request.
        </p>
      </>
    ),
  },
  {
    title: "3. How we use your information",
    content: (
      <ul>
        <li>Receive and validate Order of Payment and Student Assessment requests.</li>
        <li>Prepare assessments, payment instructions, receipts, statements, and records.</li>
        <li>Verify identity and student or academic information when necessary.</li>
        <li>Communicate with you about your submission and send related documents by email.</li>
        <li>Process uploaded supporting documents and maintain accurate institutional records.</li>
        <li>Prevent fraud, spam, unauthorized access, and security incidents.</li>
        <li>Meet legal, accounting, records-management, and audit obligations.</li>
      </ul>
    ),
  },
  {
    title: "4. Legal basis and required information",
    content: (
      <p>
        NORSU may process information to perform a service or institutional function
        requested by you, comply with legal obligations, perform a public-interest
        function, protect rights and security, or obtain consent where consent is
        required. Fields marked with an asterisk are needed to process the relevant
        request. If required information is not provided, we may be unable to accept,
        verify, process, or respond to your submission.
      </p>
    ),
  },
  {
    title: "5. Sharing and disclosure",
    content: (
      <p>
        Access is limited to NORSU personnel and authorized service providers who need
        the information for receiving, reviewing, processing, auditing, securing, or
        responding to a request. Information may also be disclosed to auditors,
        regulators, government offices, or law-enforcement authorities when required or
        permitted by law. NORSU does not sell personal information or publish submitted
        names, contact details, student numbers, documents, or transaction records for
        public viewing.
      </p>
    ),
  },
  {
    title: "6. Emails, receipt links, and uploaded documents",
    content: (
      <>
        <p>
          We may use your email address for submission confirmations, processing updates,
          assessments, receipts, statements, and responses. Some messages may contain
          personal, academic, or financial information, so protect access to your email
          account.
        </p>
        <p>
          Keep reference numbers, secure links, and access tokens confidential. Only
          upload documents necessary for your request and do not upload passwords,
          payment-card information, or unrelated personal information.
        </p>
      </>
    ),
  },
  {
    title: "7. Browser storage, retention, and security",
    content: (
      <p>
        The forms may temporarily store limited values in your browser to restore an
        unfinished or recently submitted form. This is not the official transaction
        record and can be removed by clearing browser data. NORSU retains information
        only as long as necessary for service delivery, records management, accounting,
        audit, security, and legal obligations. Reasonable organizational, physical,
        and technical safeguards are used, including access controls, validation,
        monitoring, backups, and secure development practices. No internet service is
        completely secure.
      </p>
    ),
  },
  {
    title: "8. Your privacy rights",
    content: (
      <p>
        Subject to applicable law and reasonable verification, you may request to be
        informed about processing, access or correction of your information, object to
        or restrict certain processing, request deletion where legally available,
        withdraw consent where applicable, and raise a complaint with the appropriate
        data-protection authority. We may need to verify your identity before responding.
      </p>
    ),
  },
  {
    title: "9. Contact and policy changes",
    content: (
      <p>
        For privacy questions, requests, or complaints, contact the NORSU Privacy Office
        or Data Protection Officer through the official university contact channels.
        This policy may be updated when the service, law, or processing practices change.
        The updated version will be posted on this service with a revised update date.
      </p>
    ),
  },
];

export function PrivacyPolicyPage() {
  return (
    <>
      <title>Privacy Policy | NORSU</title>
      <main className="relative isolate min-h-screen overflow-hidden bg-linear-to-br from-blue-600 via-sky-100 to-white px-4 py-8 text-slate-900 sm:px-6 sm:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -right-24 size-96 rounded-full bg-blue-300/45 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -left-32 size-120 rounded-full bg-sky-300/50 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30 bg-[linear-gradient(rgba(30,64,175,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(30,64,175,0.12)_1px,transparent_1px)] bg-size-[2.5rem_2.5rem]"
        />
        <article className="relative z-10 mx-auto max-w-4xl overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-xl">
          <header className="border-b border-slate-100 bg-blue-50/70 px-6 py-8 sm:px-10">
            <Link
              to="/"
              className="mb-6 inline-flex items-center gap-2 rounded-lg text-sm font-medium text-blue-700 hover:text-blue-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <ArrowLeft className="size-4 text-blue-700 dark:text-blue-700!" aria-hidden="true" />
              Back to home
            </Link>
            <div className="flex items-start gap-4">
              <ShieldCheck className="mt-1 size-8 shrink-0 text-blue-700 dark:text-blue-700!" aria-hidden="true" />
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-blue-950 sm:text-4xl">
                  Privacy Policy
                </h1>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  NORSU Order of Payment and Student Assessment Service
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Draft for review and approval · Last updated: November 28, 2026
                </p>
              </div>
            </div>
          </header>

          <div className="space-y-8 px-6 py-8 text-sm leading-7 text-slate-700 sm:px-10 sm:py-10">
            {policySections.map((section) => (
              <section key={section.title}>
                <h2 className="mb-2 text-lg font-semibold text-blue-950">{section.title}</h2>
                <div className="space-y-3 [&_li]:ml-5 [&_li]:list-disc">{section.content}</div>
              </section>
            ))}
            <aside className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              This policy is a working draft. Before public release, the responsible
              NORSU office should confirm the official privacy contact, retention periods,
              hosting and storage providers, and all other details with the Data Protection
              Officer or legal counsel.
            </aside>
          </div>
        </article>
      </main>
    </>
  );
}
