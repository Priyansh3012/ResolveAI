
import { useEffect, useState } from "react";
import { getAgents, inviteAgent } from "../services/userService";

function AgentManagement({ onMessage }) {
    const [agents, setAgents] = useState([]);
    const [email, setEmail] = useState("");

    const [loadingAgents, setLoadingAgents] = useState(true);
    const [sending, setSending] = useState(false);
    const [loadError, setLoadError] = useState("");

    const loadAgents = async () => {
        setLoadingAgents(true);
        setLoadError("");

        try {
            const data = await getAgents();

            if (!Array.isArray(data?.agents)) {
                throw new Error("Invalid agent list received from server.");
            }

            setAgents(data.agents);
        } catch (error) {
            setLoadError(error.message || "Failed to load agents.");
        } finally {
            setLoadingAgents(false);
        }
    };

    useEffect(() => {
        loadAgents();
    }, []);

    const handleInvite = async (event) => {
        event.preventDefault();

        if (sending) return;

        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedEmail) {
            onMessage("Please enter an email address.", "error");
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(normalizedEmail)) {
            onMessage("Please enter a valid email address.", "error");
            return;
        }

        setSending(true);
        onMessage("", "info");

        try {
            const data = await inviteAgent(normalizedEmail);

            setEmail("");

            onMessage(
                data.message || "Agent invitation sent successfully.",
                "success"
            );
        } catch (error) {
            onMessage(
                error.message || "Failed to send invitation.",
                "error"
            );
        } finally {
            setSending(false);
        }
    };

    return (
        <section className="mt-8 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-100 bg-gray-50 px-6 py-5">
                <h2 className="text-lg font-semibold text-gray-900">
                    Agent Management
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Invite support agents and manage your organization's team.
                </p>
            </div>

            <div className="space-y-8 p-6">
                {/* Invite Agent */}
                <div>
                    <h3 className="text-base font-semibold text-gray-900">
                        Invite Agent
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                        Send an invitation link to a new support agent.
                    </p>

                    <form
                        onSubmit={handleInvite}
                        className="mt-4 flex flex-col gap-3 sm:flex-row"
                    >
                        <input
                            type="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            placeholder="Enter agent email address"
                            required
                            disabled={sending}
                            className="min-w-0 flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50"
                        />

                        <button
                            type="submit"
                            disabled={sending}
                            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {sending && (
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                            )}

                            {sending ? "Sending..." : "Send Invitation"}
                        </button>
                    </form>
                </div>

                <div className="border-t border-gray-200" />

                {/* Agent List */}
                <div>
                    <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h3 className="text-base font-semibold text-gray-900">
                                Your Agents
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Agents belonging to your organization.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={loadAgents}
                            disabled={loadingAgents}
                            className="self-start rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 sm:self-auto"
                        >
                            {loadingAgents ? "Loading..." : "Refresh"}
                        </button>
                    </div>

                    {loadingAgents ? (
                        <div className="py-8 text-center text-sm text-gray-500">
                            Loading agents...
                        </div>
                    ) : loadError ? (
                        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                            <p className="text-sm text-red-600">
                                {loadError}
                            </p>

                            <button
                                type="button"
                                onClick={loadAgents}
                                className="mt-2 text-sm font-semibold text-red-700 underline"
                            >
                                Try again
                            </button>
                        </div>
                    ) : agents.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center">
                            <p className="text-sm font-medium text-gray-700">
                                No agents found
                            </p>

                            <p className="mt-1 text-sm text-gray-500">
                                Invite an agent to start building your support team.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[500px] text-left">
                                <thead>
                                    <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                                        <th className="px-4 py-3 font-medium">
                                            Agent
                                        </th>
                                        <th className="px-4 py-3 font-medium">
                                            Email
                                        </th>
                                        <th className="px-4 py-3 font-medium">
                                            Verification
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {agents.map((agent) => (
                                        <tr key={agent._id}>
                                            <td className="px-4 py-4 text-sm font-medium text-gray-900">
                                                {agent.name}
                                            </td>

                                            <td className="px-4 py-4 text-sm text-gray-600">
                                                {agent.email}
                                            </td>

                                            <td className="px-4 py-4">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                                                        agent.isEmailVerified
                                                            ? "bg-green-100 text-green-700"
                                                            : "bg-amber-100 text-amber-700"
                                                    }`}
                                                >
                                                    {agent.isEmailVerified
                                                        ? "Verified"
                                                        : "Pending verification"}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}

export default AgentManagement;
