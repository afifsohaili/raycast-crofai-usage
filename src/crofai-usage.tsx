import {
  MenuBarExtra,
  openExtensionPreferences,
  getPreferenceValues,
  Icon,
} from "@raycast/api";
import { useFetch } from "@raycast/utils";
import {
  CrofUsageResponse,
  formatUsagePercentage,
  getUsageColor,
  formatResetTime,
} from "./types";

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

  const CROFAI_ICON = "crofai-icon-16.png";

  if (isLoading && !data) {
    return <MenuBarExtra icon={CROFAI_ICON} title="CrofAI..." isLoading />;
  }

  if (!data) {
    return (
      <MenuBarExtra icon={CROFAI_ICON} title="CrofAI: --">
        <MenuBarExtra.Item
          title="Failed to load usage"
          icon={Icon.ExclamationMark}
        />
        <MenuBarExtra.Separator />
        <MenuBarExtra.Item
          title="Refresh"
          icon={Icon.ArrowClockwise}
          onAction={revalidate}
        />
        <MenuBarExtra.Item
          title="Preferences"
          icon={Icon.Gear}
          onAction={openExtensionPreferences}
        />
      </MenuBarExtra>
    );
  }

  const usableRequests = data.usable_requests ?? 0;
  const requestsPlan = data.requests_plan;

  // Calculate used requests: plan - usable = used
  const used = requestsPlan - usableRequests;
  const pct = formatUsagePercentage(used, requestsPlan);
  const color = getUsageColor(used, requestsPlan);

  return (
    <MenuBarExtra icon={CROFAI_ICON} title={pct} isLoading={isLoading}>
      <MenuBarExtra.Section title="Daily Usage">
        <MenuBarExtra.Item
          title={`${used} / ${requestsPlan}`}
          icon={Icon.Bolt}
          subtitle={`${pct} used`}
        />
      </MenuBarExtra.Section>

      {usableRequests !== null && (
        <MenuBarExtra.Section title="Reset Time">
          <MenuBarExtra.Item
            title="1 PM (GMT+8)"
            icon={Icon.Clock}
            subtitle={formatResetTime()}
            onAction={() => {
              // Open the detail view command
              window.dispatchEvent(new CustomEvent("crofai-usage-detail"));
            }}
          />
        </MenuBarExtra.Section>
      )}

      <MenuBarExtra.Separator />
      <MenuBarExtra.Item
        title="Refresh"
        icon={Icon.ArrowClockwise}
        onAction={revalidate}
      />
      <MenuBarExtra.Item
        title="Preferences"
        icon={Icon.Gear}
        onAction={openExtensionPreferences}
      />
      <MenuBarExtra.Item
        title="View Details"
        icon={Icon.Document}
        onAction={() => {
          // Open the detail view command
          window.dispatchEvent(new CustomEvent("crofai-usage-detail"));
        }}
      />
    </MenuBarExtra>
  );
}
