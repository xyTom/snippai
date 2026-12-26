<script setup lang="ts">
import type { Content } from '../content'

/** A shop's order page that charges for one lamp too many. `data-m` names what the marks point at. */
defineProps<{ order: Content['tools']['order'] }>()
</script>

<template>
  <div class="order">
    <header>
      <div>
        <p class="title" data-m="title">{{ order.title }}</p>
        <p class="sub">{{ order.placed }}</p>
      </div>
      <p class="arrives"><span data-m="arrives">{{ order.arrives }}</span></p>
    </header>
    <div class="cols">
      <div class="items">
        <div v-for="(item, n) in order.items" :key="item.name" class="item" :data-m="`item${n}`">
          <svg v-if="n === 0" viewBox="0 0 56 56" aria-hidden="true">
            <rect width="56" height="56" fill="#ffe2ad" />
            <path d="M20 15h16l8 17H12z" fill="#e2972b" />
            <path d="M27 32h2v12h-2z" fill="#7a4a12" />
            <path d="M18 44h20v3H18z" fill="#7a4a12" />
          </svg>
          <svg v-else viewBox="0 0 56 56" aria-hidden="true">
            <rect width="56" height="56" fill="#cfe4dd" />
            <rect x="15" y="11" width="28" height="35" rx="3" fill="#1f7a68" />
            <path d="M20 11v35" stroke="#0f5a4b" stroke-width="2.4" />
            <rect x="25" y="18" width="13" height="7" rx="1.5" fill="#f4f6fa" />
          </svg>
          <div>
            <p class="name">{{ item.name }}</p>
            <p class="sub">{{ item.each }}</p>
          </div>
          <span class="qty"><span :data-m="`qty${n}`">{{ item.qty }}</span></span>
          <span class="price"><span :data-m="`price${n}`">{{ item.price }}</span></span>
        </div>
        <div class="total">
          <span>{{ order.total[0] }}</span><b data-m="total">{{ order.total[1] }}</b>
        </div>
      </div>
      <div class="to">
        <p class="head">{{ order.to }}</p>
        <p class="name">{{ order.name }}</p>
        <p class="sub">{{ order.address }}</p>
        <dl>
          <div v-for="(row, n) in order.details" :key="row.label">
            <dt>{{ row.label }}</dt>
            <dd><span :data-m="`private${n}`">{{ row.value }}</span></dd>
          </div>
        </dl>
      </div>
    </div>
  </div>
</template>

<style scoped>
.order {
  container-type: inline-size;
  overflow: hidden;
  border-radius: 6px;
  background: #fff;
  color: #14202e;
  font-size: 15px;
  line-height: 1.4;
}
p,
dl,
dd {
  margin: 0;
}
header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 6px 24px;
  padding: 26px 30px 22px;
  border-bottom: 1px solid #e3e7ed;
}
.title {
  font-size: 25px;
  font-weight: 600;
  letter-spacing: -0.02em;
}
.sub {
  color: #6a7686;
  font-size: 13.5px;
}
.arrives {
  color: #1f7a68;
  font-weight: 500;
}
.cols {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
}
.items {
  padding: 12px 30px 26px;
}
.item {
  display: grid;
  grid-template-columns: 56px 1fr auto 68px;
  align-items: center;
  gap: 16px;
  padding: 14px 0;
  border-bottom: 1px solid #e3e7ed;
}
.item svg {
  width: 56px;
  height: 56px;
  border-radius: 8px;
}
.name {
  font-weight: 600;
}
.qty {
  color: #4b5768;
}
.price {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.total {
  display: flex;
  justify-content: space-between;
  padding-top: 18px;
  font-size: 17px;
  font-weight: 600;
}
.to {
  padding: 26px 30px;
  background: #f6f7f9;
}
.head {
  margin-bottom: 10px;
  color: #6a7686;
  font-size: 13.5px;
}
dl {
  display: grid;
  gap: 12px;
  margin-top: 18px;
}
dt {
  color: #6a7686;
  font-size: 13px;
}
dd {
  margin-top: 5px;
  font-variant-numeric: tabular-nums;
}
@container (max-width: 560px) {
  .cols {
    grid-template-columns: 1fr;
  }
  header,
  .items,
  .to {
    padding-inline: 18px;
  }
  .item {
    grid-template-columns: 44px 1fr auto 58px;
    gap: 10px;
  }
  .item svg {
    width: 44px;
    height: 44px;
  }
  .to {
    padding-block: 18px;
  }
}
</style>
