<script lang="ts">
  import { ArrowRight, Archive, Flag } from "@lucide/svelte";
  import { type Book, type Trip, type Question, score } from "./revision";
  import { titleFor, dateOf, formats } from "./formats";
  let {
    book,
    bank,
    open,
    review,
    home,
  }: {
    book: Book;
    bank: Question[];
    open: (n: number) => void;
    review: (t: Trip) => void;
    home: () => void;
  } = $props();
</script>

<div class="pagehead">
  <span class="eyebrow"><Archive size={15} /> TES SOUVENIRS DE ROUTE</span>
  <h1 tabindex="-1">Mon historique</h1>
  <p>Chaque balade compte. Retrouve ici tes départs et tes arrivées.</p>
</div>
<h2>En cours</h2>
{#if !Object.keys(book.active).length}<p class="empty">
    Aucune balade en cours. La prochaine t’attend dans le carnet.
  </p>{/if}
{#each formats as f}{@const t = book.active[f.n]}{#if t}<button
      class="logrow"
      onclick={() => open(f.n)}
    >
      <span>
        <b>{f.title}</b><small>
          Étape {t.index + 1} / {f.n} · Départ le {dateOf(t.started)}
        </small>
      </span><span class="action">Reprendre <ArrowRight size={16} /></span>
    </button>{/if}{/each}
<h2 class="spaced">Balades terminées</h2>
{#each book.history as t}<button class="logrow" onclick={() => review(t)}>
    <span>
      <b>{titleFor(t.ids.length)}</b><small>{dateOf(t.finished!)}</small>
    </span><span class="action">
      {score(t, bank)} / {t.ids.length}
      <ArrowRight size={16} />
    </span>
  </button>
{:else}<div class="empty">
    <Flag size={19} />
    <p>
      Ton carnet de souvenirs est encore tout neuf. Ta première série terminée
      apparaîtra ici.
    </p>
    <button class="back" onclick={home}>Choisir une balade →</button>
  </div>{/each}
