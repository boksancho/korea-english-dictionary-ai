<script setup lang="ts">
import dictionaryLogo from "~/assets/4-1024.webp"
const props = defineProps({
  wordToLookup: {
    type: String,
    default: ''
  },
  source: {
    type: String,
    default: ''
  },
  url: {
    type: String,
    default: ''
  },
  wordDefinition: {
    type: String,
    default: ''
  }
})

</script>

<template>
  <div style="display:inline-block;border:2px solid #333;border-radius:10px;background:#f9f9f9;color:#111;font-size:0.85rem;font-family:system-ui,sans-serif;max-width:480px;">
    <p style="display:flex;align-items:center;gap:5px;margin:4px 6px;">
      <img v-if="source === 'azure'" src="@/assets/dictionary.png" style="width:16px;height:16px;flex-shrink:0;object-fit:contain;" />
      <img v-else :src="dictionaryLogo" style="width:16px;height:16px;flex-shrink:0;object-fit:contain;" />
      <span><strong>{{wordToLookup}}</strong>: {{wordDefinition}}</span>
    </p>
  </div>
</template>
