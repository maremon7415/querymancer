<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { ChevronRight, Download, FileCode2, Plus } from "@lucide/vue";
import AppLogo from "@/components/icons/AppLogo.vue";
import DatabaseIcon from "@/components/icons/DatabaseIcon.vue";
import LightDropdown from "@/components/ui/LightDropdown.vue";
import { Button } from "@/components/ui/button";
import type { WelcomeSavedSqlHistoryItem } from "@/components/layout/WelcomeScreen.vue";
import { connectionDriverLabel, connectionIconType, connectionRedactedEndpointLabel, connectionRedactedNameLabel } from "@/lib/connection/connectionPresentation";
import type { WelcomePageMode } from "@/stores/settingsStore";
import type { ConnectionConfig } from "@/types/database";

type ImportSource = "dbx" | "navicat" | "dbeaver" | "datagrip" | "sqlark" | "rdm" | "another-redis";

const props = defineProps<{
  connectionTotal: number;
  connectionFormOpen: boolean;
  recentConnections: ConnectionConfig[];
  savedSqlHistoryItems: WelcomeSavedSqlHistoryItem[];
  welcomePageMode: WelcomePageMode;
}>();
const emit = defineEmits<{
  "open-connection-query": [connectionId: string];
  "open-saved-sql": [fileId: string];
  "open-url": [url: string];
  "open-engine": [type: string];
  "new-connection": [];
  "import-config": [source: ImportSource];
  "open-settings": [];
}>();

const { t } = useI18n();
const url = ref("");
// The URL can hold a password, so it leaves the screen once the connection form has it.
watch(
  () => props.connectionFormOpen,
  (open) => {
    if (open) url.value = "";
  },
);
// The private home page hides saved work, so it must not claim there is none.
const isFirstRun = computed(() => props.welcomePageMode === "workspace" && props.connectionTotal === 0);
const engines = [
  { type: "postgres", label: "PostgreSQL" },
  { type: "mysql", label: "MySQL" },
  { type: "sqlite", label: "SQLite" },
  { type: "sqlserver", label: "SQL Server" },
  { type: "mongodb", label: "MongoDB" },
  { type: "redis", label: "Redis" },
];
const importSources = computed(() => [
  { value: "dbeaver", label: t("sidebar.importDbeaver") },
  { value: "datagrip", label: t("sidebar.importDatagrip") },
  { value: "navicat", label: t("sidebar.importNavicat") },
  { value: "dbx", label: t("sidebar.importDbx") },
  { value: "sqlark", label: t("sidebar.importSqlark") },
  { value: "rdm", label: t("sidebar.importRdm") },
  { value: "another-redis", label: t("sidebar.importAnotherRedis") },
]);

function submitUrl() {
  const value = url.value.trim();
  if (value) emit("open-url", value);
}
// Like upstream, the home page never shows a server address: people share this screen.
function connectionSummary(connection: ConnectionConfig) {
  const place = connectionRedactedEndpointLabel(connection);
  if (place && !place.includes("*")) return place;
  return [connectionDriverLabel(connection), connection.database].filter(Boolean).join(", ");
}
function savedSqlPlace(item: WelcomeSavedSqlHistoryItem) {
  return [item.connectionName, item.database, item.folderName].filter(Boolean).join(" / ");
}
</script>

<template>
  <div data-welcome-screen class="home">
    <div class="column">
      <header>
        <AppLogo class="logo" />
        <h1>{{ t(isFirstRun ? "querymancer.home.firstTitle" : "querymancer.home.title") }}</h1>
      </header>

      <form class="url" @submit.prevent="submitUrl">
        <input v-model="url" type="text" spellcheck="false" autocomplete="off" :aria-label="t('querymancer.home.urlLabel')" :placeholder="t('querymancer.home.urlPlaceholder')" />
        <Button type="submit" class="connect" :disabled="!url.trim()">{{ t("querymancer.home.connect") }}</Button>
      </form>
      <div class="ways">
        <Button variant="outline" @click="emit('new-connection')"><Plus class="h-4 w-4" />{{ t("querymancer.home.newConnection") }}</Button>
        <LightDropdown
          model-value=""
          :items="importSources"
          :aria-label="t('querymancer.home.importFrom')"
          :trigger-icon="Download"
          :trigger-label="t('querymancer.home.importFrom')"
          trigger-class="ways-import inline-flex h-8 items-center gap-2 rounded-md px-2.5 text-sm font-medium hover:bg-muted"
          trigger-icon-class="h-4 w-4"
          content-class="w-60"
          :show-trigger-label="true"
          :show-chevron="true"
          :highlight-selected="false"
          check-position="none"
          align="start"
          @update:model-value="(value: string) => emit('import-config', value as ImportSource)"
        />
      </div>

      <section v-if="isFirstRun">
        <h2>{{ t("querymancer.home.pickEngine") }}</h2>
        <div class="engines">
          <button v-for="engine in engines" :key="engine.type" type="button" @click="emit('open-engine', engine.type)"><DatabaseIcon :db-type="engine.type" class="h-6 w-6" />{{ engine.label }}</button>
        </div>
        <button type="button" class="more" @click="emit('new-connection')">{{ t("querymancer.home.allEngines") }}</button>
      </section>

      <section v-if="recentConnections.length">
        <h2>{{ t("querymancer.home.recent") }}</h2>
        <ul>
          <li v-for="connection in recentConnections" :key="connection.id">
            <button type="button" class="row" :data-production="connection.is_production || undefined" :style="connection.color ? { '--paint': connection.color } : undefined" @click="emit('open-connection-query', connection.id)">
              <DatabaseIcon :db-type="connectionIconType(connection)" class="h-5 w-5 shrink-0" />
              <span class="text">
                <strong>{{ connectionRedactedNameLabel(connection) }}</strong>
                <small>{{ connectionSummary(connection) }}</small>
              </span>
              <span v-if="connection.is_production" class="tag">{{ t("querymancer.productionTag") }}</span>
              <ChevronRight class="go h-4 w-4" />
            </button>
          </li>
        </ul>
      </section>

      <section v-if="savedSqlHistoryItems.length">
        <h2>{{ t("querymancer.home.savedQueries") }}</h2>
        <ul>
          <li v-for="item in savedSqlHistoryItems" :key="item.id">
            <button type="button" class="row" @click="emit('open-saved-sql', item.id)">
              <FileCode2 class="h-5 w-5 shrink-0 text-muted-foreground" />
              <span class="text">
                <strong>{{ item.name }}</strong>
                <small>{{ savedSqlPlace(item) }}</small>
              </span>
              <ChevronRight class="go h-4 w-4" />
            </button>
          </li>
        </ul>
      </section>

      <button type="button" class="more" @click="emit('open-settings')">{{ t("querymancer.home.settings") }}</button>
    </div>
  </div>
</template>

<style scoped>
.home {
  min-width: 0;
  overflow: hidden auto;
  background: var(--background);
  container-type: inline-size;
}
.column {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 47rem;
  margin-inline: auto;
  padding: clamp(28px, 9vh, 96px) 28px 40px;
}
header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 8px;
}
.logo {
  width: 60px;
  height: 60px;
}
h1 {
  font-size: 30px;
  font-weight: 700;
  letter-spacing: -0.015em;
  line-height: 1.15;
}
h2 {
  margin-bottom: 6px;
  font-size: 14px;
  font-weight: 600;
  color: var(--muted-foreground);
}
section {
  margin-top: 18px;
}
.url {
  display: flex;
  border: 1px solid var(--input);
  border-radius: 9px;
  background: var(--card);
  padding: 5px;
}
.url:focus-within {
  border-color: var(--ring);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ring) 22%, transparent);
}
.url input {
  flex: 1;
  min-width: 0;
  padding-inline: 10px;
  background: none;
  outline: none;
  font-family: var(--font-mono);
  font-size: 13.5px;
}
.url input::placeholder {
  color: var(--muted-foreground);
}
.connect {
  height: 36px;
  padding-inline: 18px;
}
.ways {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.engines {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
@container (max-width: 34rem) {
  .engines {
    grid-template-columns: repeat(2, 1fr);
  }
}
.engines button {
  display: flex;
  align-items: center;
  gap: 12px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: var(--card);
  padding: 13px 14px;
  font-size: 14px;
  font-weight: 550;
  text-align: start;
}
.engines button:hover {
  border-color: var(--primary);
}
ul {
  margin-inline: -12px;
}
.row {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 14px;
  border-radius: 9px;
  padding: 9px 12px;
  text-align: start;
}
.row[style]::before,
.row[data-production]::before {
  content: "";
  align-self: stretch;
  width: 4px;
  margin-block: 2px;
  border-radius: 2px;
  background: var(--paint, var(--querymancer-rose, var(--destructive)));
}
.row[data-production]::before {
  background: var(--querymancer-rose, var(--destructive));
}
.row:hover {
  background: var(--accent);
}
.text {
  display: grid;
  flex: 1;
  min-width: 0;
}
.text > * {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
strong {
  font-size: 15px;
  font-weight: 600;
}
small {
  font-size: 13px;
  color: var(--muted-foreground);
}
.tag {
  border-radius: 5px;
  background: var(--querymancer-rose, var(--destructive));
  padding: 1px 8px;
  font-size: 12px;
  font-weight: 600;
  color: #fff;
}
.go {
  flex: none;
  color: var(--muted-foreground);
}
.more {
  align-self: flex-start;
  margin-top: 10px;
  border-radius: 6px;
  padding: 3px 0;
  font-size: 13px;
  color: var(--muted-foreground);
}
.more:hover {
  color: var(--foreground);
  text-decoration: underline;
}
button:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 1px;
}
</style>
