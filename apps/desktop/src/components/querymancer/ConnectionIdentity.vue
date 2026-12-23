<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import AppLogo from "@/components/icons/AppLogo.vue";
import { connectionRedactedNameLabel } from "@/lib/connection/connectionPresentation";
import type { ConnectionConfig } from "@/types/database";

const props = defineProps<{ connection?: ConnectionConfig; database?: string; production: boolean }>();
const { t } = useI18n();
const name = computed(() => (props.connection ? connectionRedactedNameLabel(props.connection) : t("querymancer.noConnection")));
const place = computed(() => {
  if (!props.database || props.database === name.value) return "";
  return props.connection?.db_type === "redis" ? `db${props.database}` : props.database;
});
</script>

<template>
  <div class="identity" data-connection-identity data-tauri-drag-region :title="place ? `${name} / ${place}` : name">
    <AppLogo class="logo" />
    <span class="name" :class="{ idle: !connection }" data-tauri-drag-region>{{ name }}</span>
    <span v-if="place" class="place" data-tauri-drag-region>{{ place }}</span>
    <span v-if="production" class="tag" data-tauri-drag-region>{{ t("querymancer.productionTag") }}</span>
  </div>
</template>

<style scoped>
.identity {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
  max-width: min(20rem, 30vw);
  margin-inline: 4px 10px;
  white-space: nowrap;
}
.logo {
  width: 22px;
  height: 22px;
  flex: none;
  pointer-events: none;
}
.name {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 15px;
  font-weight: 650;
}
.name.idle {
  font-weight: 500;
  color: var(--muted-foreground);
}
.place {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 13px;
  color: var(--muted-foreground);
}
.tag {
  flex: none;
  border: 1px solid currentColor;
  border-radius: 5px;
  padding: 1px 7px;
  font-size: 12px;
  font-weight: 600;
}
</style>
