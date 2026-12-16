<template>
  <el-config-provider>
    <div v-if="showEnv" class="env-flag" :class="envKind">{{ envLabel }}</div>
    <router-view />
  </el-config-provider>
</template>

<script setup>
import { getApiBaseUrl } from './services/apiBase';

const api = getApiBaseUrl();
const showEnv = import.meta.env.DEV;
const envKind = /localhost|127\.0\.0\.1/.test(api) ? 'is-local' : 'is-pro';
const envLabel = `${envKind === 'is-local' ? 'LOCAL' : 'PRO'} · ${api || 'chưa đặt API'}`;
</script>

<style>
html, body, #app {
  margin: 0;
  min-height: 100%;
  font-family: "Segoe UI", Roboto, Arial, sans-serif;
}
.env-flag {
  position: fixed;
  z-index: 4000;
  top: 8px;
  left: 50%;
  transform: translateX(-50%);
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.02em;
  pointer-events: none;
}
.env-flag.is-local { background: #dcfce7; color: #166534; }
.env-flag.is-pro { background: #ffedd5; color: #9a3412; }
</style>
