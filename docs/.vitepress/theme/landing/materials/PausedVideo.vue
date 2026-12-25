<template>
  <div class="video" lang="en" aria-hidden="true">
    <div class="code" data-snip="code">
      <pre><i>def</i> <b>flatten</b>(xs):
    <i>for</i> x <i>in</i> xs:
        <i>if</i> isinstance(x, list):
            <i>yield from</i> <b>flatten</b>(x)
        <i>else</i>:
            <i>yield</i> x</pre>
    </div>
    <div class="shade" />
    <div class="bar">
      <div class="track"><span /></div>
      <svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l12.5-7.5z" /></svg>
      <span>18:24 / 47:10</span>
      <span class="title">Lecture 7: Generators</span>
    </div>
  </div>
</template>

<style scoped>
.video {
  position: relative;
  width: 480px;
  height: 296px;
  overflow: hidden;
  border-radius: 10px;
  background:
    radial-gradient(90% 90% at 85% 10%, #2b3f6b 0%, transparent 60%),
    linear-gradient(160deg, #1b2440, #10141f 70%);
  color: #dfe6f5;
}
.code {
  position: absolute;
  left: 22px;
  top: 22px;
  padding: 8px 10px;
}
pre {
  margin: 0;
  font-family: 'Snippai Mono', ui-monospace, monospace;
  font-size: 17px;
  line-height: 1.68;
}
i {
  color: #ff9d7a;
  font-style: normal;
}
b {
  color: #8fd0ff;
  font-weight: 500;
}
.shade {
  position: absolute;
  inset: auto 0 0;
  height: 96px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
}
.bar {
  position: absolute;
  inset: auto 20px 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding-top: 13px;
  font-family: var(--sans);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: #fff;
}
.bar svg {
  width: 17px;
  height: 17px;
}
.title {
  margin-left: auto;
  opacity: 0.75;
}
.track {
  position: absolute;
  inset: 0 0 auto;
  height: 3px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.28);
}
.track span {
  display: block;
  width: 39%;
  height: 100%;
  border-radius: 3px;
  background: #ff4d4d;
}
</style>
