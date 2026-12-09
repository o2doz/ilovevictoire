<script lang="ts">
  import {
    Sparkles,
    ArrowRight,
    Flower2,
    Heart,
    MapPin,
    Cherry,
    Route,
    Clock3,
    Play,
  } from "@lucide/svelte";
  import { type Book, type Pool, poolName } from "./revision";
  import { formats, type Mode } from "./formats";
  let {
    book,
    open,
    total,
    pool = $bindable(),
  }: {
    book: Book;
    open: (n: Mode) => void;
    total: number;
    pool: Pool;
  } = $props();
  const sections = [
    {
      title: "Choisis ta balade",
      label: "SÉRIES ALÉATOIRES",
      items: formats.filter((f) => !f.ids),
    },
    {
      title: "Les ateliers de Victoire",
      label: "PARCOURS THÉMATIQUES",
      items: formats.filter((f) => f.ids),
    },
  ];
  let studied = $derived(
    new Set(
      [...book.history, ...Object.values(book.active)].flatMap(
        (t) => t?.ids.slice(0, t.answers.length) ?? [],
      ),
    ).size,
  );
  const icons = [Flower2, Cherry, Route];
</script>

<section class="hero">
  <div class="hero-copy">
    <span class="eyebrow hero-label">
      <Sparkles size={15} /> TON CARNET DE RÉVISION
    </span>
    <h1 tabindex="-1">En route <br /><em>mon coeur</em></h1>
    <p>
      <span lang="ln">Mbote</span>, Victoire ! Une petite carte de Kinshasa pour
      t’accompagner dans tes révisions du code de la route français. On y va à ton rythme.
    </p>
    <a class="primary" href="#balades">
      Choisir ma balade <ArrowRight size={17} />
    </a>
  </div>
  <div class="art" aria-hidden="true">
    <div class="postcard">
      <i class="tape"></i><img
        src="{import.meta.env.BASE_URL}riviera.svg"
        alt=""
      />
      <div class="caption">
        <span>Au bord du fleuve Congo</span><Heart size={16} />
      </div>
    </div>
    <div class="postmark">
      <span>KINSHASA</span><Heart size={22} fill="currentColor" /><span>
        R.D. CONGO
      </span>
    </div>
    <Sparkles class="twinkle" size={27} />
  </div>
</section>
{#each sections as section, sectionIndex}
  <section id={sectionIndex === 0 ? "balades" : "ateliers"} class="balades">
    <div class="sectionhead">
      <div>
        <div class="eyebrow"><MapPin size={14} /> {section.label}</div>
        <h2>{section.title}</h2>
      </div>
      <span class="count">
        {sectionIndex === 0
          ? `${studied} / ${total.toLocaleString("fr-FR")} étudiées`
          : "6 parcours fixes"}
      </span>
    </div>
    <p class="sectionnote">
      {sectionIndex === 0
        ? "Pioche dans toute la banque DrivingVQA (auto et moto), en priorité parmi les situations inédites."
        : "Six situations auto par atelier, toujours dans le même ordre. Rejoue-les pour consolider tes repères."}
    </p>
    {#if sectionIndex === 0}<label class="pool-filter">
        Pour mes nouveaux départs <select bind:value={pool}>
          <option value="all">Toute la banque · auto + moto</option><option
            value="car"
          >
            Permis voiture uniquement
          </option><option value="motorcycle">Permis moto uniquement</option>
        </select>
      </label>{/if}
    <div class="cards" class:four={sectionIndex === 0}>
      {#each section.items as f, i}
        {@const Icon = icons[i % icons.length]}
        {@const trip = book.active[f.key]}
        <button class={"format tint-" + (i % 3)} onclick={() => open(f.key)}>
          <span class="cardtop">
            <span class="tile"><Icon size={28} strokeWidth={1.6} /></span><span
              class="numero"
            >
              N° 0{i + 1}
            </span>
          </span>
          <strong>{f.title}</strong><span class="description">
            {f.description}
          </span>
          <span class="cardbottom">
            <span><Clock3 size={14} /> {f.n} questions</span><b>
              {trip ? "Reprendre" : "Partir"}
              {#if trip}<Play size={12} />{:else}<ArrowRight size={14} />{/if}
            </b>
          </span>
          {#if trip}<span class="resume">
              En cours · {poolName(trip.pool)} · étape {trip.index + 1}/{f.n}
            </span>{/if}
        </button>
      {/each}
    </div>
  </section>
{/each}
