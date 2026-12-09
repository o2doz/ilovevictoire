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
  import type { Book } from "./revision";
  import { formats } from "./formats";
  let { book, open }: { book: Book; open: (n: number) => void } = $props();
  const icons = [Flower2, Cherry, Route];
</script>

<section class="hero">
  <div class="hero-copy">
    <span class="eyebrow hero-label">
      <Sparkles size={15} /> TON CARNET DE RÉVISION
    </span>
    <h1 tabindex="-1">En route,<br /><em>ma Victoire !</em></h1>
    <p>
      Un peu de code, beaucoup de douceur. Choisis ta balade et révise le code
      de la route à ton rythme.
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
        <span>Sur la route du bonheur</span><Heart size={16} />
      </div>
    </div>
    <div class="postmark">
      <span>CLUB VICTOIRE</span><Heart size={22} fill="currentColor" /><span>
        BON VOYAGE
      </span>
    </div>
    <Sparkles class="twinkle" size={27} />
  </div>
</section>
<section id="balades" class="balades">
  <div class="sectionhead">
    <div>
      <div class="eyebrow"><MapPin size={14} /> LES ITINÉRAIRES</div>
      <h2>Choisis ta balade</h2>
    </div>
    <span class="count">3 formats de révision</span>
  </div>
  <div class="cards">
    {#each formats as f, i}
      {@const Icon = icons[i]}
      {@const trip = book.active[f.n]}
      <button class={"format tint-" + i} onclick={() => open(f.n)}>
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
            En cours · étape {trip.index + 1}/{f.n}
          </span>{/if}
      </button>
    {/each}
  </div>
</section>
