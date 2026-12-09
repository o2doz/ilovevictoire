<script lang="ts">
  import { tick, onMount } from "svelte";
  import type { Mode } from "./lib/formats";
  import {
    BookHeart,
    History as HistoryIcon,
    Heart,
    LockKeyhole,
    SteeringWheel,
    Flower2,
  } from "@lucide/svelte";
  import bankUrl from "./lib/questions.json?url";
  import {
    empty,
    restore,
    start,
    choose,
    confirm,
    advance,
    type Pool,
    type Book,
    type Trip,
    type Question,
  } from "./lib/revision";
  import Home from "./lib/Home.svelte";
  import Quiz from "./lib/Quiz.svelte";
  import History from "./lib/History.svelte";
  import Result from "./lib/Result.svelte";
  let bank = $state.raw<Question[]>([]),
    loadError = $state(false);
  async function loadBank() {
    loadError = false;
    try {
      const response = await fetch(bankUrl);
      if (!response.ok) throw new Error("catalogue");
      const rows: Question[] = await response.json();
      if (!Array.isArray(rows) || !rows.length) throw new Error("catalogue");
      try {
        book = restore(localStorage.getItem(key), rows);
      } catch {
        warning = true;
      }
      bank = rows;
    } catch {
      loadError = true;
    }
  }
  onMount(() => {
    void loadBank();
  });
  const key = "club-victoire:carnet:v1";
  let book = $state<Book>(empty()),
    warning = $state(false);
  type View = "home" | "quiz" | "history" | "result";
  let view = $state<View>("home"),
    size = $state<Mode>(5),
    result = $state<Trip>();
  let trip = $derived(book.active[size]),
    question = $derived(bank.find((q) => q.id === trip?.ids[trip.index]));
  let credits: HTMLDialogElement;
  let pool = $state<Pool>("all");
  function save(next: Book) {
    book = next;
    try {
      localStorage.setItem(key, JSON.stringify(next));
      warning = false;
    } catch {
      warning = true;
    }
  }
  async function go(v: View) {
    view = v;
    await tick();
    window.scrollTo(0, 0);
    document
      .querySelector<HTMLElement>("main h1")
      ?.focus({ preventScroll: true });
  }
  function open(n: Mode) {
    size = n;
    save(start(book, n, bank, pool));
    go("quiz");
  }
  function review(t: Trip) {
    result = t;
    go("result");
  }
  async function next() {
    save(advance(book, size));
    if (!book.active[size]) review(book.history[0]);
    else {
      await tick();
      document.querySelector<HTMLElement>("#question")?.focus();
    }
  }
</script>

<svelte:head>
  <title>Club Victoire — Mon carnet de conduite</title><meta
    name="description"
    content="Un carnet tout doux pour réviser le code de la route en images et suivre tes balades, sans compte."
  />
</svelte:head>
<header>
  <div class="headinner">
    <button
      class="brand"
      onclick={() => go("home")}
      aria-label="Club Victoire, accueil"
    >
      <span class="brandicon"><SteeringWheel size={25} /></span><span>
        Club <em>Victoire</em>
      </span>
    </button>
    <nav aria-label="Navigation principale">
      <button
        class:current={view === "home" || view === "quiz"}
        onclick={() => go("home")}
      >
        <BookHeart size={16} /> Mon carnet
      </button><button
        class:current={view === "history" || view === "result"}
        onclick={() => go("history")}
      >
        <HistoryIcon size={16} /> Historique
      </button>
    </nav>
    <span class="clubtag"><span></span> ÉDITION PERSONNELLE</span>
  </div>
</header>
<main>
  {#if warning}<p role="alert" class="notice">
      Le stockage de ton navigateur est indisponible. Tu peux réviser, mais ta
      progression risque de ne pas être conservée.
    </p>{/if}
  {#if !bank.length}<section class="panel result" role="status">
      {#if loadError}<p>
          Le catalogue n’a pas pu être chargé. Ton carnet n’a pas été modifié.
        </p>
        <button class="primary" onclick={loadBank}>Réessayer</button>{:else}<p>
          Ouverture de ton carnet…
        </p>{/if}
    </section>
  {:else if view === "home"}<Home {book} {open} total={bank.length} bind:pool />
  {:else if view === "quiz" && trip && question}<Quiz
      t={trip}
      q={question}
      select={(k) => save(choose(book, size, k, bank))}
      submit={() => save(confirm(book, size))}
      {next}
      leave={() => go("home")}
    />
  {:else if view === "history"}<History
      {book}
      {bank}
      {open}
      {review}
      home={() => go("home")}
    />
  {:else if view === "result" && result}<Result
      t={result}
      {bank}
      history={() => go("history")}
      again={() => go("home")}
    />{/if}
</main>
<footer>
  <span class="footbrand"><Heart size={15} /> Fait pour Victoire</span><span>
    <LockKeyhole size={13} /> Progression sur cet appareil
  </span><button onclick={() => credits.showModal()}>Sources & crédits</button>
</footer>
<dialog bind:this={credits}>
  <div class="credits">
    <span class="eyebrow"><Flower2 size={16} /> LE CARNET</span>
    <h2>Sources & crédits</h2>
    <p>
      {bank.length.toLocaleString("fr-FR")} situations des jeux train et test de
      <a href="https://huggingface.co/datasets/EPFL-DrivingVQA/DrivingVQA">
        DrivingVQA
      </a>, par Charles Corbière, Simon Roburin, Syrielle Montariol, Antoine
      Bosselut et Alexandre Alahi (EPFL, 2025).
    </p>
    <p>
      Parcours thématiques adaptés en français ; dans le reste de la banque, la
      traduction est automatique et le texte anglais est consultable. Les
      réponses exactes proviennent du jeu original, y compris pour les scènes
      moto et les questions doubles. Photos redimensionnées en WebP. La fiche du
      jeu indique MIT et ses métadonnées indiquent <a
        href="https://creativecommons.org/licenses/by/4.0/"
      >
        CC BY 4.0
      </a>.
      <a href="https://github.com/o2doz/ilovevictoire/blob/main/DATA.md">
        Attribution et provenance
      </a>.
    </p>
    <p>
      Support d’entraînement non officiel, pas un examen blanc. Aucun compte ni
      envoi de tes réponses : effacer les données du navigateur efface ton
      carnet.
    </p>
    <button class="primary" onclick={() => credits.close()}>Fermer</button>
  </div>
</dialog>
