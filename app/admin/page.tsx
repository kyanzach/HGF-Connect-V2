import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import DashboardChartsClient from "@/components/DashboardChartsClient";

export const metadata: Metadata = { title: "Admin Dashboard" };

async function getDashboardStats() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const startOfRange = new Date(Date.UTC(currentYear, currentMonth, 1, 0, 0, 0, 0));
  const endOfRange = new Date(Date.UTC(currentYear, currentMonth + 1, 0, 23, 59, 59, 999));

  const [
    members,
    eventsThisMonth,
    recentLogs,
    recentServices,
  ] = await Promise.all([
    db.member.findMany({
      select: {
        status: true,
        ageGroup: true,
        attendance: {
          select: { attendanceDate: true }
        }
      }
    }),
    db.event.count({
      where: { eventDate: { gte: startOfMonth }, status: "scheduled" },
    }),
    db.appLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    db.event.findMany({
      orderBy: { eventDate: "asc" },
      where: {
        eventType: { in: ["sunday_service", "grace_night", "special_event"] },
        status: { in: ["scheduled", "completed"] },
        eventDate: {
          gte: startOfRange,
          lte: endOfRange,
        }
      },
      select: {
        id: true,
        title: true,
        eventDate: true,
        attendance: {
          select: { id: true }
        }
      }
    }),
  ]);

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(now.getDate() - 30);

  let activeCount = 0;
  let inactiveCount = 0;
  let guestCount = 0;
  let archivedCount = 0;
  let pendingCount = 0;
  
  let activeAdults = 0;
  let activeYouth = 0;
  let activeKids = 0;
  let inactiveAdults = 0;
  let inactiveYouth = 0;
  let inactiveKids = 0;

  members.forEach(m => {
    if (m.status === "archived") {
      archivedCount++;
      return;
    }
    if (m.status === "pending") {
      pendingCount++;
      return;
    }

    // Determine segment dynamically
    let segment: "active" | "inactive" | "guest" = "guest";
    if (m.status === "active") {
      segment = "active";
    } else if (m.status === "inactive") {
      segment = "inactive";
    } else if (m.status === "guest") {
      segment = "guest";
    } else {
      // Auto
      const records = m.attendance || [];
      const total = records.length;
      if (total <= 1) {
        segment = "guest";
      } else {
        const dates = records.map(a => a.attendanceDate ? new Date(a.attendanceDate).getTime() : 0);
        const latest = Math.max(...dates);
        if (latest >= thirtyDaysAgo.getTime()) {
          segment = "active";
        } else {
          segment = "inactive";
        }
      }
    }

    // Increment segmentation counters
    if (segment === "active") {
      activeCount++;
    } else if (segment === "inactive") {
      inactiveCount++;
    } else if (segment === "guest") {
      guestCount++;
    }

    // Count age groups for active and inactive segments
    const age = m.ageGroup || "Adult";
    if (segment === "active") {
      if (age === "Adult") activeAdults++;
      else if (age === "Youth") activeYouth++;
      else if (age === "Kids") activeKids++;
    } else if (segment === "inactive") {
      if (age === "Adult") inactiveAdults++;
      else if (age === "Youth") inactiveYouth++;
      else if (age === "Kids") inactiveKids++;
    }
  });

  const totalMembers = members.length;
  const smsPending = 0; // SMS batch model coming in future phase

  const attendanceTrend = recentServices.map(ev => ({
    id: ev.id,
    title: ev.title,
    eventDate: ev.eventDate.toISOString(),
    count: ev.attendance.length
  }));

  return {
    activeCount,
    inactiveCount,
    guestCount,
    archivedCount,
    pendingCount,
    totalMembers,
    eventsThisMonth,
    recentLogs,
    smsPending,
    activeAdults,
    activeYouth,
    activeKids,
    inactiveAdults,
    inactiveYouth,
    inactiveKids,
    attendanceTrend
  };
}

export default async function AdminDashboardPage() {
  const [session, stats] = await Promise.all([auth(), getDashboardStats()]);

  if (session?.user?.role === "usher") {
    redirect("/admin/members");
  }

  if (session?.user?.role === "multimedia") {
    redirect("/admin/multimedia");
  }

  return (
    <div style={{ padding: "2rem 2.5rem" }}>
      {/* Header */}
      <div style={{ marginBottom: "2rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.02em", margin: 0 }}>
            Dashboard
          </h1>
          <p style={{ color: "#64748b", marginTop: "0.25rem", marginBottom: 0 }}>
            Welcome back, {(session?.user as any)?.firstName}! Here&apos;s what&apos;s happening today.
          </p>
        </div>
        <Link
          href="/raffle"
          style={{
            background: "linear-gradient(135deg, #0f172a 0%, #0e7490 100%)",
            color: "#ffffff",
            border: "1px solid #4EB1CB",
            borderRadius: "10px",
            padding: "0.65rem 1.2rem",
            fontSize: "0.85rem",
            fontWeight: 700,
            textDecoration: "none",
            whiteSpace: "nowrap",
            boxShadow: "0 4px 12px rgba(14, 116, 144, 0.2)",
          }}
        >
          Launch 3D Stage Raffle →
        </Link>
      </div>

      {/* Stats Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1.25rem",
          marginBottom: "2.5rem",
        }}
      >
        <StatCard label="Active Members" value={stats.activeCount} icon="✅" color="#10b981" href="/admin/members?tab=active" />
        <StatCard label="Inactive Members" value={stats.inactiveCount} icon="💤" color="#f59e0b" href="/admin/members?tab=inactive" />
        <StatCard label="Guests" value={stats.guestCount} icon="👋" color="#8b5cf6" href="/admin/members?tab=guests" />
        <StatCard label="Archived Members" value={stats.archivedCount} icon="📁" color="#64748b" href="/admin/members?tab=archived" />
        <StatCard label="Pending Approval" value={stats.pendingCount} icon="⏳" color="#f59e0b" href="/admin/review" />
        <StatCard label="Total Members" value={stats.totalMembers} icon="📋" color="#4eb1cb" href="/admin/members" />
        <StatCard label="Events This Month" value={stats.eventsThisMonth} icon="📅" color="#10b981" href="/admin/events" />
        <StatCard label="Pending SMS" value={stats.smsPending} icon="📱" color="#3b82f6" href="/admin/sms" />
      </div>

      {/* Charts (Attendance Trends & Demographic Distribution) */}
      <DashboardChartsClient stats={stats} attendanceTrend={stats.attendanceTrend} />

      {/* Active Age Groups Breakdown */}
      <div style={{ marginBottom: "1.5rem" }}>
        <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#10b981", marginBottom: "1rem" }}>
          Active Age Groups
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "1.25rem",
          }}
        >
          <StatCard label="Active Adults" value={stats.activeAdults} icon="👨" color="#3b82f6" href="/admin/members?tab=active&age=Adult" />
          <StatCard label="Active Youth" value={stats.activeYouth} icon="🧑" color="#ec4899" href="/admin/members?tab=active&age=Youth" />
          <StatCard label="Active Kids" value={stats.activeKids} icon="👧" color="#10b981" href="/admin/members?tab=active&age=Kids" />
        </div>
      </div>

      {/* Inactive Age Groups Breakdown */}
      <div style={{ marginBottom: "2.5rem" }}>
        <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#f59e0b", marginBottom: "1rem" }}>
          Inactive Age Groups
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "1.25rem",
          }}
        >
          <StatCard label="Inactive Adults" value={stats.inactiveAdults} icon="😴" color="#64748b" href="/admin/members?tab=inactive&age=Adult" />
          <StatCard label="Inactive Youth" value={stats.inactiveYouth} icon="🥱" color="#ec4899" href="/admin/members?tab=inactive&age=Youth" />
          <StatCard label="Inactive Kids" value={stats.inactiveKids} icon="💤" color="#f59e0b" href="/admin/members?tab=inactive&age=Kids" />
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ marginBottom: "2.5rem" }}>
        <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#0f172a", marginBottom: "1rem" }}>
          Quick Actions
        </h2>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <ActionButton href="/admin/members" icon="➕" label="Add Member" color="#4eb1cb" />
          <ActionButton href="/admin/events" icon="📅" label="Create Event" color="#8b5cf6" />
          <ActionButton href="/admin/send-sms" icon="📱" label="Send SMS" color="#10b981" />
          <ActionButton href="/admin/review" icon="✅" label="Review Pending" color="#f59e0b" />
          <ActionButton href="/api/auth/sso/attendance" icon="📟" label="Attendance Kiosk" color="#3b82f6" />
          <ActionButton href="/admin/stewardshop/love-gifts" icon="❤️" label="Love Gifts" color="#ef4444" />
          <ActionButton href="/admin/lifegroup" icon="👥" label="LIFE Groups" color="#4eb1cb" />
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#0f172a" }}>Recent Activity</h2>
        </div>
        <div
          style={{
            background: "white",
            borderRadius: "12px",
            border: "1px solid #e2e8f0",
            overflow: "hidden",
          }}
        >
          {stats.recentLogs.length === 0 ? (
            <p style={{ padding: "2rem", color: "#94a3b8", textAlign: "center" }}>No activity yet</p>
          ) : (
            stats.recentLogs.map((log, i) => (
              <div
                key={log.id}
                style={{
                  display: "flex",
                  gap: "1rem",
                  padding: "0.875rem 1.25rem",
                  alignItems: "flex-start",
                  borderBottom: i < stats.recentLogs.length - 1 ? "1px solid #f1f5f9" : "none",
                }}
              >
                <div
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    background: "#4eb1cb",
                    marginTop: "6px",
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: "0.875rem", color: "#374151", marginBottom: "0.125rem" }}>
                    <strong>{log.performedByName}</strong> · {log.description}
                  </p>
                  <p style={{ fontSize: "0.75rem", color: "#94a3b8" }}>
                    {log.pageTitle} · {formatDate(log.createdAt)}
                  </p>
                </div>
                <span
                  style={{
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    padding: "0.15rem 0.5rem",
                    borderRadius: "4px",
                    background: "#f1f5f9",
                    color: "#64748b",
                    flexShrink: 0,
                  }}
                >
                  {log.actionType}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
  href,
}: {
  label: string;
  value: number;
  icon: string;
  color: string;
  href?: string;
}) {
  const content = (
    <div
      style={{
        background: "white",
        border: "1px solid #e2e8f0",
        borderRadius: "12px",
        padding: "1.5rem",
        display: "flex",
        gap: "1rem",
        alignItems: "flex-start",
        cursor: href ? "pointer" : "default",
        transition: href ? "box-shadow 0.15s" : undefined,
      }}
    >
      <div
        style={{
          width: "44px",
          height: "44px",
          borderRadius: "10px",
          background: `${color}18`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "1.25rem",
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <div>
        <div style={{ fontSize: "1.75rem", fontWeight: 800, color: "#0f172a", lineHeight: 1 }}>
          {value}
        </div>
        <div style={{ fontSize: "0.8125rem", color: "#64748b", marginTop: "0.25rem" }}>
          {label}
        </div>
      </div>
    </div>
  );

  return href ? (
    <Link href={href} style={{ textDecoration: "none" }}>
      {content}
    </Link>
  ) : (
    content
  );
}

function ActionButton({
  href,
  icon,
  label,
  color,
}: {
  href: string;
  icon: string;
  label: string;
  color: string;
}) {
  return (
    <Link
      href={href}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
        padding: "0.625rem 1.125rem",
        borderRadius: "8px",
        border: `1px solid ${color}33`,
        background: `${color}0f`,
        textDecoration: "none",
        color: "#0f172a",
        fontSize: "0.875rem",
        fontWeight: 600,
      }}
    >
      {icon} {label}
    </Link>
  );
}
