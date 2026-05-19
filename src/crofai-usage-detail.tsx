import { List, getPreferenceValues, Icon, ActionPanel, Action } from "@raycast/api";
import { useFetch } from "@raycast/utils";
import { CrofUsageResponse, formatUsagePercentage, getUsageColor, formatResetTime } from "./types";

interface Preferences {
  apiKey: string;
  defaultModel: string;
}

export default function Command() {
  const prefs = getPreferenceValues<Preferences>();
  const apiKey = prefs.apiKey || "";

  const { isLoading, data, revalidate } = useFetch<CrofUsageResponse>(
    "https://crof.ai/usage_api/",
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      keepPreviousData: true,
    },
  );

  if (isLoading && !data) {
    return <List isLoading />;
  }

  if (!data) {
    return (
      <List>
        <List.EmptyView
          icon={Icon.ExclamationMark}
          title="Failed to load usage"
          description="Check your API key in preferences"
        />
      </List>
    );
  }

  const usableRequests = data.usable_requests ?? 0;
  const requestsPlan = data.requests_plan;

  // Calculate used requests: plan - usable = used
  const used = requestsPlan - usableRequests;
  const pct = formatUsagePercentage(used, requestsPlan);
  const color = getUsageColor(used, requestsPlan);

  return (
    <List isLoading={isLoading}>
      <List.Section title="Daily Usage">
        <List.Item
          icon={Icon.Bolt}
          title={`${used} / ${requestsPlan}`}
          subtitle={`${pct} used`}
          accessories={[
            { text: `${data.usable_requests || 0} remaining`, icon: Icon.Checkmark },
            { text: `Credits: ${data.credits}`, icon: Icon.Trophy },
          ]}
        />
      </List.Section>

      {usableRequests !== null && (
        <List.Section title="Reset Time">
          <List.Item
            icon={Icon.Clock}
            title="Daily Reset"
            subtitle="Resets at 1 PM (GMT+8)"
            accessories={[{ text: formatResetTime() }]}
          />
        </List.Section>
      )}

      <List.Section title="Plan Details">
        <List.Item
          icon={Icon.Document}
          title="Requests Plan"
          subtitle={`${requestsPlan.toLocaleString()} requests/month`}
        />
        <List.Item
          icon={Icon.Key}
          title="Auth Method"
          subtitle="Bearer Token"
        />
      </List.Section>

      <List.Section title="Actions">
        <List.Item
          title="Open CrofAI Console"
          icon={Icon.Link}
          subtitle="Visit crof.ai for more info"
          actions={
            <ActionPanel>
              <Action
                title="Open CrofAI Console"
                icon={Icon.Link}
                onAction={() => {
                  import("@raycast/api").then(({ open }) =>
                    open("https://crof.ai"),
                  );
                }}
              />
            </ActionPanel>
          }
        />
      </List.Section>
    </List>
  );
}
