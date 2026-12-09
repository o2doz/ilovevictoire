<script lang="ts">
  import { Heart, ArrowLeft, Check, RotateCcw } from "@lucide/svelte";
  import {
    exact,
    score,
    gradedCount,
    type Question,
    type Trip,
  } from "./revision";
  import { titleFor, dateOf } from "./formats";
  function choice(q: Question, k: string) {
    return `${q.parts ? q.parts[k === "A" || k === "B" ? 0 : 1] + " — " : ""}${k}. ${q.options[k]}`;
  }
  let {
    t,
    bank,
    history,
    again,
  }: { t: Trip; bank: Question[]; history: () => void; again: () => void } =
    $props();
</script>

<button class="back" onclick={history}>
  <ArrowLeft size={16} /> Mon historique
</button>
<div class="result panel">
  <span class="eyebrow"><Heart size={15} /> BALADE TERMINÉE</span>
  <h1 tabindex="-1">Bravo, Victoire !</h1>
  <div class="bigscore">
    {score(t, bank)} <small>/ {gradedCount(t, bank)}</small>
  </div>
  <p>{titleFor(t.mode ?? t.ids.length)} · {dateOf(t.finished!)}</p>
  <p>Chaque trajet te fait avancer, même quand il y a des détours.</p>
  <button class="primary" onclick={again}>
    <RotateCcw size={15} /> Choisir une autre balade
  </button>
</div>
<h2 class="spaced">Tes réponses en détail</h2>
{#each t.ids as id, i}{@const q = bank.find((x) => x.id === id)!}{@const ok =
    exact(t.answers[i], q.correct)}
  <details class="review">
    <summary>
      <span class="review-icon">
        {#if ok}<Check size={16} />{:else}<Heart size={16} />{/if}
      </span><b>{i + 1}. {q.text}</b><small>
        {q.ungraded ? "Hors score" : ok ? "Juste" : "À revoir"}
      </small>
    </summary>
    <div class="reviewbody">
      <img
        src={import.meta.env.BASE_URL + q.image}
        alt="Situation de la question {i + 1}"
        loading="lazy"
      />
      <div>
        <p>
          <b>Ton choix :</b>
          {t.answers[i].map((k) => choice(q, k)).join(" · ")}
        </p>
        <p>
          <b>
            {q.ungraded
              ? "Clé source incohérente (hors score) :"
              : "Bonne réponse :"}
          </b>
          {q.correct.map((k) => choice(q, k)).join(" · ")}
        </p>
        <p>{q.explanation}</p>
        {#if q.original}<details>
            <summary>Traduction automatique · voir l’original</summary>
            <p lang="en">{q.original.parts.join(" / ")}</p>
            <p lang="en">
              {Object.entries(q.original.options)
                .map(([k, v]) => `${k}. ${v || k}`)
                .join(" · ")}
            </p>
            <p lang="en">{q.original.explanation}</p>
          </details>{/if}
      </div>
    </div>
  </details>{/each}
