import { List, getPreferenceValues, Icon, ActionPanel, Action } from "@raycast/api";
import { useFetch } from "@raycast/utils";
import {
  CrofModelsResponse,
  CrofModel,
  formatPricing,
  formatContext,
} from "./types";

interface Preferences {
  apiKey: string;
  defaultModel: string;
}

export default function Command() {
  const prefs = getPreferenceValues<Preferences>();
  const apiKey = prefs.apiKey || "";

  const { isLoading, data, revalidate } = useFetch<CrofModelsResponse>(
    "https://crof.ai/v1/models",
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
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
          title="Failed to load models"
          description="Check your API key in preferences"
        />
      </List>
    );
  }

  const models = data.data;

  return (
    <List isLoading={isLoading}>
      <List.Section title="Available Models">
        {models.map((model) => (
          <List.Item
            key={model.id}
            icon={Icon.Bolt}
            title={model.name}
            subtitle={`${model.id} • ${formatContext(model.context_length)}`}
            accessories={[
              { text: formatPricing(model.pricing), icon: Icon.Trophy },
              { text: `${model.speed} tokens/s`, icon: Icon.Bolt },
            ]}
            actions={
              <ActionPanel>
                <Action
                  title="Use in Chat"
                  icon={Icon.Plus}
                  onAction={() => {
                    // Open the chat command with model parameter
                    window.dispatchEvent(new CustomEvent("crofai-chat", { detail: { model: model.id } }));
                  }}
                />
              </ActionPanel>
            }
          />
        ))}
      </List.Section>

      <List.Section title="Sorted by Speed (Fastest First)">
        {models
          .sort((a, b) => b.speed - a.speed)
          .slice(0, 5)
          .map((model) => (
            <List.Item
              key={`sorted-${model.id}`}
              icon={Icon.Bolt}
              title={model.name}
              subtitle={`${model.speed} tokens/s`}
              accessories={[{ text: model.id }]}
            />
          ))}
      </List.Section>

      <List.Section title="Actions">
        <List.Item
          title="Refresh"
          icon={Icon.ArrowClockwise}
          actions={
            <ActionPanel>
              <Action
                title="Refresh"
                icon={Icon.ArrowClockwise}
                onAction={revalidate}
              />
            </ActionPanel>
          }
        />
      </List.Section>
    </List>
  );
}
