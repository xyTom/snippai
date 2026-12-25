<script setup lang="ts">
const rows = [
  ['Mercury', '4,879', '3.7', '0'],
  ['Venus', '12,104', '8.9', '0'],
  ['Earth', '12,756', '9.8', '1'],
  ['Mars', '6,792', '3.7', '2']
]
</script>

<template>
  <div class="sheet" lang="en" aria-hidden="true">
    <p><b>Table 2.</b> The inner planets</p>
    <table data-snip="table">
      <thead>
        <tr>
          <th>Planet</th>
          <th>Diameter, km</th>
          <th>Gravity, m/s²</th>
          <th>Moons</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row[0]">
          <td v-for="cell in row" :key="cell">{{ cell }}</td>
        </tr>
      </tbody>
    </table>
    <p class="note">Values rounded. Diameters are equatorial.</p>
  </div>
</template>

<style scoped>
.sheet {
  width: 400px;
  height: 284px;
  padding: 22px 26px;
  background: linear-gradient(200deg, #f4f7fb, #dfe6ef);
  color: #14202e;
  font-family: 'Snippai Textbook', 'STIX Two Text', 'Times New Roman', serif;
  font-size: 16px;
}
p {
  margin: 0 0 12px;
}
.note {
  margin: 12px 0 0;
  font-size: 12.5px;
  font-style: italic;
  color: #53606f;
}
table {
  display: table;
  width: 100%;
  margin: 0;
  border-collapse: collapse;
  border-block: 1.5px solid #14202e;
}
tr,
th,
td {
  border: 0;
  background: none !important;
}
th {
  padding: 8px 6px;
  border-bottom: 0.75px solid #14202e;
  color: inherit;
  font-size: 13.5px;
  font-weight: 600;
  text-align: right;
}
td {
  padding: 5.5px 6px;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
:is(th, td):first-child {
  text-align: left;
}
</style>
