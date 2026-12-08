<script setup lang="ts">
defineProps<{
  moveNumber: number
}>()

const emit = defineEmits<{
  reset: []
}>()
</script>

<template>
  <header class="header">
    <span class="logo">
      <svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
        <circle cx="24" cy="25" r="17" fill="none" stroke="var(--grelot)" stroke-width="4" />
        <path
          d="M8 46 24 4l16 42M13 31h22"
          fill="none"
          stroke="var(--papier)"
          stroke-width="4.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <span class="logo-name">AnarChess</span>
    </span>

    <span class="pill">
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="var(--grelot)"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M8 4h11v12a4 4 0 0 1-4 4H7a3 3 0 0 1-3-3v-1h10v1a3 3 0 0 0 3 3M8 4a2 2 0 0 0-2 2v10M11 8h5M11 12h5" />
      </svg>
      Règle : Standard
    </span>
    <span class="pill pill-mono" data-testid="move-number">Tour {{ moveNumber }}</span>

    <div class="actions">
      <button type="button" class="reset" data-testid="reset" @click="emit('reset')">
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" />
        </svg>
        Réinitialiser
      </button>
    </div>
  </header>
</template>

<style scoped>
.header {
  width: 100%;
  max-width: 1360px;
  margin: 0 auto;
  box-sizing: border-box;
  padding: 10px 32px;
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-right: 8px;
}

.logo-name {
  font: 800 26px/1 var(--font-titre);
}

.pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 34px;
  padding: 0 12px;
  border-radius: var(--rayon-pilule);
  background: var(--encre-2);
  box-shadow: inset 0 0 0 1px var(--trait);
  font-size: 14px;
}

.pill-mono {
  font: 600 14px var(--font-mono);
}

.actions {
  margin-left: auto;
  display: flex;
  gap: 8px;
}

.reset {
  height: 44px;
  padding: 0 14px;
  border: 0;
  border-radius: var(--rayon-champ);
  background: transparent;
  color: var(--papier);
  font-weight: 700;
  font-size: 15px;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.reset:hover {
  background: var(--encre-3);
}

.reset:focus-visible {
  outline: 3px solid var(--grelot);
  outline-offset: 3px;
}
</style>
