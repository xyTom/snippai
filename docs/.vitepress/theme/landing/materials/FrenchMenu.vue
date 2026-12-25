<template>
  <div class="menu" lang="fr" aria-hidden="true">
    <p class="menu-title">Carte<br />du soir</p>
    <section>
      <h4>Les entrées</h4>
      <p><span>Soupe à l’oignon gratinée</span><b>11</b></p>
    </section>
    <section data-snip="menu">
      <h4>Les plats</h4>
      <p><span>Blanquette de veau<br />à l’ancienne</span><b>24</b></p>
      <p><span>Sole meunière,<br />pommes vapeur</span><b>32</b></p>
      <h4 class="gap">Les desserts</h4>
      <p><span>Tarte fine aux pommes</span><b>10</b></p>
      <p><span>Île flottante</span><b>9</b></p>
    </section>
  </div>
</template>

<style scoped>
.menu {
  width: 300px;
  height: 500px;
  padding: 34px 30px 0;
  background:
    radial-gradient(120% 70% at 30% 0%, rgba(255, 255, 255, 0.1), transparent 60%),
    #14382c;
  color: #f3e7cc;
  font-family: 'Snippai Menu', 'Didot', 'Bodoni 72', serif;
}
.menu-title {
  margin: 0 0 22px;
  font-size: 54px;
  font-style: italic;
  font-weight: 400;
  line-height: 0.86;
  letter-spacing: -0.03em;
}
h4 {
  margin: 0 0 9px;
  font-size: 15px;
  font-style: italic;
  font-weight: 400;
  color: #d9a96a;
}
.gap {
  margin-top: 18px;
}
section + section {
  margin-top: 18px;
}
p {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin: 0 0 9px;
  font-size: 18px;
  line-height: 1.16;
  letter-spacing: -0.005em;
}
.menu-title {
  display: block;
}
b {
  font-weight: 500;
}
</style>
