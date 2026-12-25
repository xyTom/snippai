<template>
  <div class="paper" lang="en" aria-hidden="true">
    <div class="q" data-snip="geometry">
      <p><b>7.</b> AB is a diameter of the circle with centre O, and ∠CAB = 32°. Find ∠ABC.</p>
      <svg viewBox="36 0 226 206" fill="none" stroke="#2a1a10" stroke-width="1.7" stroke-linejoin="round">
        <circle cx="150" cy="108" r="88" />
        <path d="M62 108h176L188.6 28.9z" />
        <circle cx="150" cy="108" r="2.6" fill="#2a1a10" stroke="none" />
        <path d="M92 108a30 30 0 0 0-4.56-15.9" />
        <g fill="#2a1a10" stroke="none" font-size="19" font-style="italic">
          <text x="42" y="114">A</text>
          <text x="245" y="114">B</text>
          <text x="191" y="20">C</text>
          <text x="144" y="130">O</text>
        </g>
        <text x="97" y="100" fill="#2a1a10" stroke="none" font-size="16">32°</text>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.paper {
  width: 400px;
  height: 260px;
  padding: 20px 18px;
  background: linear-gradient(170deg, #ffc48f, #f7a566);
  color: #2a1a10;
  font-family: 'Snippai Textbook', 'STIX Two Text', 'Times New Roman', serif;
}
.q {
  display: grid;
  grid-template-columns: 148px 1fr;
  gap: 10px;
  padding: 6px 8px;
}
p {
  margin: 6px 0 0;
  font-size: 17px;
  line-height: 1.4;
}
svg {
  display: block;
  width: 100%;
}
</style>
