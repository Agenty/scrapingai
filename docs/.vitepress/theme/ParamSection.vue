<template>
  <section class="param-section">
    <div class="param-text">
      <slot />
    </div>
    <div v-if="$slots.code" class="param-code">
      <slot name="code" />
    </div>
  </section>
</template>
