import type {
  ApprovalItem,
  EndpointMapItem,
  EscrowHoldItem,
  GigDetail,
  GigItem,
  MilestoneItem,
  ShowcaseMetric,
  TransactionItem,
  WalletCard,
} from "../types/prototype";

export const usePrototypeData = () => {
  const metrics: ShowcaseMetric[] = [
    {
      label: "Client Funds Collected",
      value: "KES 482,300",
      hint: "Into project wallets",
      tone: "default",
    },
    {
      label: "Escrow Currently Held",
      value: "KES 191,000",
      hint: "Reserved on active gigs",
      tone: "warning",
    },
    {
      label: "Released To Talent",
      value: "KES 214,700",
      hint: "Ready for settlement",
      tone: "success",
    },
    {
      label: "Approvals Pending",
      value: "04 payouts",
      hint: "Awaiting ops sign-off",
      tone: "info",
    },
  ];

  const gigs: GigItem[] = [
    {
      id: "gig-001",
      title: "Brand identity retainer",
      client: "Okello Foods",
      talent: "Amina K.",
      category: "Design",
      budget: "KES 62,500",
      dueIn: "2 days",
      status: "Escrow active",
      statusTone: "warning",
      funded: "KES 62,500",
      escrowed: "KES 35,000",
    },
    {
      id: "gig-002",
      title: "Landing page redesign",
      client: "Mira Tech",
      talent: "Dennis O.",
      category: "Frontend",
      budget: "KES 48,000",
      dueIn: "Today",
      status: "Ready for payout",
      statusTone: "success",
      funded: "KES 48,000",
      escrowed: "KES 0",
    },
    {
      id: "gig-003",
      title: "Video edit package",
      client: "Nuru Media",
      talent: "Peter M.",
      category: "Video",
      budget: "UGX 1,950,000",
      dueIn: "4 days",
      status: "Funding pending",
      statusTone: "info",
      funded: "UGX 0",
      escrowed: "UGX 0",
    },
    {
      id: "gig-004",
      title: "SEO content sprint",
      client: "BluePeak",
      talent: "Sarah N.",
      category: "Marketing",
      budget: "KES 34,800",
      dueIn: "1 day",
      status: "Approval queue",
      statusTone: "neutral",
      funded: "KES 34,800",
      escrowed: "KES 17,400",
    },
  ];

  const milestones: MilestoneItem[] = [
    {
      name: "Discovery and moodboards",
      amount: "KES 12,500",
      due: "Completed",
      status: "Paid",
      statusTone: "success",
    },
    {
      name: "Primary identity concepts",
      amount: "KES 22,500",
      due: "Due today",
      status: "In escrow",
      statusTone: "warning",
    },
    {
      name: "Final asset handoff",
      amount: "KES 27,500",
      due: "Due in 2 days",
      status: "Pending funding",
      statusTone: "info",
    },
  ];

  const gigDetails: GigDetail[] = [
    {
      id: "gig-001",
      title: "Brand identity retainer",
      client: "Okello Foods",
      talent: "Amina K.",
      category: "Design",
      description:
        "Full identity refresh covering discovery, concepts, final marks, and delivery assets with staged release from escrow.",
      budget: "KES 62,500",
      funded: "KES 62,500",
      escrowed: "KES 35,000",
      released: "KES 12,500",
      payoutReady: "KES 17,800",
      payoutRail: "M-Pesa",
      milestones,
    },
    {
      id: "gig-002",
      title: "Landing page redesign",
      client: "Mira Tech",
      talent: "Dennis O.",
      category: "Frontend",
      description:
        "Responsive redesign with copy updates, QA handoff, and staged payout once release is confirmed.",
      budget: "KES 48,000",
      funded: "KES 48,000",
      escrowed: "KES 0",
      released: "KES 48,000",
      payoutReady: "KES 17,800",
      payoutRail: "M-Pesa",
      milestones: [
        {
          name: "Wireframes",
          amount: "KES 10,000",
          due: "Completed",
          status: "Paid",
          statusTone: "success",
        },
        {
          name: "UI build",
          amount: "KES 22,000",
          due: "Completed",
          status: "Paid",
          statusTone: "success",
        },
        {
          name: "QA and launch",
          amount: "KES 16,000",
          due: "Queued for payout",
          status: "Ready",
          statusTone: "info",
        },
      ],
    },
  ];

  const wallets: WalletCard[] = [
    {
      owner: "Treasury wallet",
      role: "Marketplace",
      amount: "KES 617,440",
      available: "KES 426,440 available",
      status: "Operational",
    },
    {
      owner: "Escrow reserve",
      role: "Held funds",
      amount: "KES 191,000",
      available: "KES 191,000 locked",
      status: "Protected",
    },
    {
      owner: "Talent release pool",
      role: "Payouts",
      amount: "KES 88,600",
      available: "KES 52,100 queued",
      status: "Needs payout",
    },
  ];

  const approvals: ApprovalItem[] = [
    {
      title: "Amina K. payout",
      amount: "KES 35,000",
      rail: "M-Pesa",
      status: "requires_approval",
      statusTone: "warning",
    },
    {
      title: "Dennis O. payout",
      amount: "KES 17,800",
      rail: "M-Pesa",
      status: "Queued",
      statusTone: "neutral",
    },
    {
      title: "Peter M. payout",
      amount: "UGX 1,950,000",
      rail: "Pan-African",
      status: "requires_approval",
      statusTone: "info",
    },
  ];

  const transactions: TransactionItem[] = [
    {
      title: "Collection",
      counterparty: "Okello Foods",
      time: "09:12",
      amount: "+KES 48,000",
      status: "Completed",
      statusTone: "success",
      gigId: "gig-001",
    },
    {
      title: "Escrow create",
      counterparty: "Brand identity retainer",
      time: "10:04",
      amount: "KES 22,500",
      status: "Completed",
      statusTone: "success",
      gigId: "gig-001",
    },
    {
      title: "Escrow release",
      counterparty: "Landing page redesign",
      time: "11:37",
      amount: "KES 17,800",
      status: "Processing",
      statusTone: "info",
      gigId: "gig-002",
    },
    {
      title: "Payout",
      counterparty: "Amina K.",
      time: "13:25",
      amount: "KES 35,000",
      status: "Pending",
      statusTone: "warning",
      gigId: "gig-001",
    },
  ];

  const escrows: EscrowHoldItem[] = [
    {
      gigId: "gig-001",
      title: "Primary identity concepts",
      owner: "Amina K.",
      amount: "KES 22,500",
      releaseAt: "Today · 16:00",
      status: "Awaiting release",
      statusTone: "warning",
    },
    {
      gigId: "gig-004",
      title: "SEO content sprint",
      owner: "Sarah N.",
      amount: "KES 17,400",
      releaseAt: "Tomorrow · 11:30",
      status: "Protected",
      statusTone: "neutral",
    },
    {
      gigId: "gig-003",
      title: "Video edit deposit",
      owner: "Peter M.",
      amount: "UGX 850,000",
      releaseAt: "Pending funding",
      status: "Draft hold",
      statusTone: "info",
    },
  ];

  const endpointMap: EndpointMapItem[] = [
    {
      label: "Fund gig",
      serverRoute: "/api/gigs/:id/fund",
      paydRoute: "POST /v1/collections/mpesa",
      result: "transaction status: processing -> completed|failed",
    },
    {
      label: "Lock escrow",
      serverRoute: "/api/contracts/:id/escrow",
      paydRoute: "POST /v1/escrows",
      result: "available balance -> escrow hold",
    },
    {
      label: "Release milestone",
      serverRoute: "/api/contracts/:id/release",
      paydRoute: "POST /v1/escrows/:id/release",
      result: "escrow -> available balance",
    },
    {
      label: "Pay talent",
      serverRoute: "/api/payouts",
      paydRoute: "POST /v1/payouts/mpesa",
      result: "status: requires_approval or processing",
    },
    {
      label: "Approve or reject payout",
      serverRoute: "/api/payouts/:id/approval",
      paydRoute: "POST /v1/payouts/:id/approve | /reject",
      result: "requires_approval -> processing|cancelled",
    },
    {
      label: "Sync callback",
      serverRoute: "/api/payd/callbacks",
      paydRoute: "POST /internal/callbacks/payd",
      result: "processing -> completed|failed|expired",
    },
  ];

  return {
    metrics,
    gigs,
    gigDetails,
    milestones,
    wallets,
    approvals,
    transactions,
    escrows,
    endpointMap,
    getGigById(id: string): GigDetail {
      return gigDetails.find((gig) => gig.id === id) ?? gigDetails[0];
    },
    getTransactionsByGig(id: string) {
      return transactions.filter((item) => item.gigId === id);
    },
  };
};
