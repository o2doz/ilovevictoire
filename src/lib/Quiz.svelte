<script lang="ts">
  import {
    ArrowRight,
    ArrowLeft,
    Heart,
    Check,
    Maximize2,
  } from "@lucide/svelte";
  import { exact, type Question, type Trip } from "./revision";
  import { titleFor } from "./formats";
  let {
    t,
    q,
    select,
    submit,
    next,
    leave,
  }: {
    t: Trip;
    q: Question;
    select: (k: string) => void;
    submit: () => void;
    next: () => void;
    leave: () => void;
  } = $props();
  let locked = $derived(t.answers.length > t.index);
  let modal: HTMLDialogElement;
</script>

<button class="back" onclick={leave}>
  <ArrowLeft size={16} /> Retour au carnet
</button>
<div class="sectionhead quizhead">
  <div>
    <div class="eyebrow">TON ITINÉRAIRE</div>
    <h1 tabindex="-1">{titleFor(t.ids.length)}</h1>
  </div>
  <b class="pill">Étape {t.index + 1} / {t.ids.length}</b>
</div>
<progress
  value={t.answers.length}
  max={t.ids.length}
  aria-label="Questions validées"
></progress>
{#key q.id}
  <section class="quiz panel enter">
    <div class="photo">
      <button
        onclick={() => modal.showModal()}
        aria-label="Agrandir la photo de la situation"
      >
        <img
          src={import.meta.env.BASE_URL + q.image}
          alt="Situation routière à observer pour répondre à la question"
        /><span><Maximize2 size={16} /> Agrandir</span>
      </button><small>PHOTO DE ROUTE · DRIVINGVQA #{q.id}</small>
    </div>
    <div class="question">
      <div class="eyebrow">QUESTION {String(t.index + 1).padStart(2, "0")}</div>
      <h2 tabindex="-1" id="question">{q.text}</h2>
      <p class="muted">Sélectionne la ou les bonnes réponses.</p>
      <div class="options" role="group" aria-labelledby="question">
        {#each Object.entries(q.options) as [k, v]}
          <button
            disabled={locked}
            aria-pressed={t.draft.includes(k)}
            class:selected={t.draft.includes(k)}
            class:right={locked && q.correct.includes(k)}
            class:wrong={locked &&
              t.draft.includes(k) &&
              !q.correct.includes(k)}
            onclick={() => select(k)}
          >
            <b>{k}</b>
            {v}
            {#if t.draft.includes(k)}<Check size={16} />{/if}
          </button>
        {/each}
      </div>
      {#if locked}
        <div class="feedback" role="status">
          <strong>
            <Heart size={16} />
            {exact(t.draft, q.correct)
              ? "Bien vu, Victoire !"
              : "Un repère pour la prochaine fois"}
          </strong>
          <p><b>Réponse : {q.correct.join(" + ")}</b> · {q.explanation}</p>
        </div>
        <button class="primary" onclick={next}>
          {t.index === t.ids.length - 1
            ? "Voir mon bilan"
            : "Question suivante"}
          <ArrowRight size={16} />
        </button>
      {:else}<button
          class="primary"
          onclick={submit}
          disabled={!t.draft.length}
        >
          Valider ma réponse <Check size={17} />
        </button>{/if}
    </div>
  </section>
{/key}
<dialog bind:this={modal}>
  <button class="back" onclick={() => modal.close()}>
    Fermer la photo ✕
  </button><img
    src={import.meta.env.BASE_URL + q.image}
    alt="Vue agrandie de la situation routière"
  />
</dialog>
