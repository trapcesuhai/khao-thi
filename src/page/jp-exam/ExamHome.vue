<template>
  <main class="home">
    <section>
      <p>Phòng thi</p>
      <h1>Mở link vào thi được gửi để làm bài.</h1>
    </section>
  </main>
</template>

<style scoped>
.home {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: #f3f5f8;
  color: #1f2933;
}
section {
  width: min(440px, 100%);
  background: #fff;
  border-radius: 16px;
  padding: 32px 28px;
  box-shadow: 0 16px 40px rgba(16, 24, 40, 0.08);
}
p {
  margin: 0 0 8px;
  color: #2f6fed;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
h1 {
  margin: 0;
  font-size: 22px;
  line-height: 1.4;
}
</style>
