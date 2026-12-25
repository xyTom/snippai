<template>
  <div class="dialog" lang="en" aria-hidden="true">
    <div class="in" data-snip="error">
      <span class="icon">!</span>
      <div>
        <p class="t">Could not start the server</p>
        <p class="m">connect ECONNREFUSED<br />127.0.0.1:5432</p>
      </div>
    </div>
    <div class="ok">OK</div>
  </div>
</template>

<style scoped>
.dialog {
  width: 352px;
  padding: 14px 14px 16px;
  border-radius: 14px;
  background: #e9e9ee;
  color: #17171a;
  font-family: var(--sans);
}
.in {
  display: flex;
  gap: 14px;
  padding: 8px;
}
.icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 42px;
  height: 42px;
  border-radius: 11px;
  background: #e5484d;
  color: #fff;
  font-size: 25px;
  font-weight: 700;
}
p {
  margin: 0;
}
.t {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.m {
  margin-top: 4px;
  font-family: 'Snippai Mono', ui-monospace, monospace;
  font-size: 13px;
  line-height: 1.5;
  color: #46464d;
}
.ok {
  width: 92px;
  margin: 8px 8px 0 auto;
  border-radius: 7px;
  background: #2f7cf6;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  line-height: 28px;
  text-align: center;
}
</style>
