<script setup lang="ts">
/** Name, type and default of an option, under its heading */
const props = defineProps<{
  name: string;
  type: string;
  default?: string;
  /** Field name in the REST API body, when it differs from the SDK option */
  api?: string;
}>();
</script>

<template>
  <div class="param">
    <code class="param-name">{{ name }}</code>
    <span class="param-type">
      [<code>{{ type }}</code>]<template v-if="props.default !== undefined"> (<code class="param-default">{{ props.default }}</code>)</template>
    </span>
    <span v-if="api" class="param-api">REST API: <code>{{ api }}</code></span>
  </div>
</template>
