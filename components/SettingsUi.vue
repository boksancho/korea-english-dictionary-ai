<script lang="ts" setup>
import { ref, watch, onMounted } from 'vue'
import { storage } from '@wxt-dev/storage'

defineProps({
  msg: String,
});

const checked = ref<boolean>(false);

watch(checked, async (newValue) => {
  await storage.setItem<boolean>("local:isActive", newValue);
})

onMounted(async () => {
  const isActive = await storage.getItem<boolean>("local:isActive")
  checked.value = !!isActive
  const caption = checked.value === true ? 'On' : 'Off'
  chrome.action.setBadgeText({"text": caption });
})
</script>

<template>
  <div class="flex items-center mb-3">
    <img src="@/assets/32.png" class="w-8 h-8" alt="My logo" />
    <h2 class="text-[1.1rem] font-semibold ml-2 m-0">Settings</h2>
  </div>
  <div class="border border-[#444] rounded-lg p-4">
    <label class="flex items-center gap-3 cursor-pointer text-[0.9rem] font-medium">
      <span>Enable</span>
      <button
        type="button"
        role="switch"
        :aria-checked="checked"
        @click="checked = !checked"
        :class="{ on: checked }"
        class="toggle"
      >
        <span class="knob" />
      </button>
    </label>
    <p class="mt-3 text-[0.78rem] text-[#999] leading-relaxed">
      Uses Chrome built-in AI (Gemini Nano) or Edge built-in AI (Phi Silica).<br/>
      No API key required.
    </p>
  </div>
</template>

<style scoped>
.toggle {
  position: relative;
  width: 44px;
  height: 24px;
  border-radius: 12px;
  background: #555;
  border: none;
  cursor: pointer;
  transition: background 0.2s;
  padding: 0;
  flex-shrink: 0;
}
.toggle.on {
  background: #22c55e;
}
.knob {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.2s;
}
.toggle.on .knob {
  transform: translateX(20px);
}
</style>
