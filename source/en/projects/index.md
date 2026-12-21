---
title: Code & Tools
date: 2026-02-08 22:39:00
comments: false
lang: en
---

<section class="lab-doc-panel is-hero">
  <div class="lab-doc-eyebrow">OPEN-SOURCE CODE</div>
  <h2>Research scripts and numerical packages</h2>
  <p>Standalone packages extracted from daily DFT, micromagnetics, Wannier90, and cluster parameter-sweep workflows, each with minimal runnable examples.</p>
</section>

<div class="project-grid">
  <article class="project-card bento-card">
    <div class="project-card-top">
      <span class="direction-index">01</span>
      <span class="status-pill is-active">ACTIVE</span>
    </div>
    <h3>qvqe-toolkit</h3>
    <p>VQE scripts for small-molecule ground-state energies, including particle-number-conserving ansätze, zero-noise extrapolation (ZNE), and Qiskit/PennyLane wrappers.</p>
    <div class="project-tags">
      <span class="tag-chip">Python</span>
      <span class="tag-chip">Qiskit</span>
      <span class="tag-chip">PennyLane</span>
    </div>
    <div class="project-card-foot">
      <span class="project-ver">v0.8.2 · MIT</span>
      <a class="project-repo-link" href="https://github.com/bowenphys/qvqe-toolkit" target="_blank" rel="noopener">GitHub ↗</a>
    </div>
  </article>

  <article class="project-card bento-card">
    <div class="project-card-top">
      <span class="direction-index">02</span>
      <span class="status-pill is-active">ACTIVE</span>
    </div>
    <h3>dft-mag-analyzer</h3>
    <p>Post-processing scripts for VASP and Quantum ESPRESSO magnetism runs: local moments, spin-resolved bands, PDOS, and exchange/DMI parameter extraction.</p>
    <div class="project-tags">
      <span class="tag-chip">Python</span>
      <span class="tag-chip">ASE</span>
      <span class="tag-chip">Pymatgen</span>
    </div>
    <div class="project-card-foot">
      <span class="project-ver">v1.2.0 · Apache-2.0</span>
      <a class="project-repo-link" href="https://github.com/bowenphys/dft-mag-analyzer" target="_blank" rel="noopener">GitHub ↗</a>
    </div>
  </article>

  <article class="project-card bento-card">
    <div class="project-card-top">
      <span class="direction-index">03</span>
      <span class="status-pill is-dev">IN DEV</span>
    </div>
    <h3>micro-mag-solver</h3>
    <p>LLB solver and mumax3 trajectory analyzer for tracking skyrmion guiding centers, topological charge, Hall angles, and finite-temperature stability.</p>
    <div class="project-tags">
      <span class="tag-chip">Python</span>
      <span class="tag-chip">CuPy</span>
      <span class="tag-chip">mumax3</span>
    </div>
    <div class="project-card-foot">
      <span class="project-ver">v0.5.4 · MIT</span>
      <a class="project-repo-link" href="https://github.com/bowenphys/micro-mag-solver" target="_blank" rel="noopener">GitHub ↗</a>
    </div>
  </article>

  <article class="project-card bento-card">
    <div class="project-card-top">
      <span class="direction-index">04</span>
      <span class="status-pill is-val">TESTING</span>
    </div>
    <h3>wannier-postproc</h3>
    <p>Wannier90 tight-binding post-processor for computing 2D Berry curvature maps, anomalous/valley Hall conductivities, and second-harmonic generation (SHG) spectra.</p>
    <div class="project-tags">
      <span class="tag-chip">Julia</span>
      <span class="tag-chip">Wannier90</span>
      <span class="tag-chip">NumPy</span>
    </div>
    <div class="project-card-foot">
      <span class="project-ver">v0.6.1 · BSD-3</span>
      <a class="project-repo-link" href="https://github.com/bowenphys/wannier-postproc" target="_blank" rel="noopener">GitHub ↗</a>
    </div>
  </article>

  <article class="project-card bento-card">
    <div class="project-card-top">
      <span class="direction-index">05</span>
      <span class="status-pill is-active">STABLE</span>
    </div>
    <h3>phase-atlas-ctl</h3>
    <p>Cluster parameter-sweep and adaptive mesh-refinement runner with Slurm checkpoint/restart support for mapping gap-closing phase boundaries.</p>
    <div class="project-tags">
      <span class="tag-chip">Python</span>
      <span class="tag-chip">Slurm</span>
      <span class="tag-chip">HDF5</span>
    </div>
    <div class="project-card-foot">
      <span class="project-ver">v1.0.3 · MIT</span>
      <a class="project-repo-link" href="https://github.com/bowenphys/phase-atlas-ctl" target="_blank" rel="noopener">GitHub ↗</a>
    </div>
  </article>

  <article class="project-card bento-card">
    <div class="project-card-top">
      <span class="direction-index">06</span>
      <span class="status-pill is-val">TESTING</span>
    </div>
    <h3>kubo-cache-bench</h3>
    <p>Velocity-operator caching benchmark for large tight-binding Kubo conductivity scans across chemical potential and broadening grids on GPUs.</p>
    <div class="project-tags">
      <span class="tag-chip">C++</span>
      <span class="tag-chip">CUDA</span>
      <span class="tag-chip">Kubo</span>
    </div>
    <div class="project-card-foot">
      <span class="project-ver">v0.3.2 · MIT</span>
      <a class="project-repo-link" href="https://github.com/bowenphys/kubo-cache-bench" target="_blank" rel="noopener">GitHub ↗</a>
    </div>
  </article>
</div>

<section class="lab-doc-panel project-skeleton">
  <div class="lab-doc-eyebrow">REPOSITORY LAYOUT</div>
  <div class="skeleton-grid">
    <div class="skeleton-item">
      <code>README.md</code>
      <p>Dependencies, physical unit conventions, and quick-start commands.</p>
    </div>
    <div class="skeleton-item">
      <code>configs/</code>
      <p>Sample input decks and Slurm submission templates.</p>
    </div>
    <div class="skeleton-item">
      <code>scripts/</code>
      <p>Batch runners, convergence checks, and data extraction scripts.</p>
    </div>
    <div class="skeleton-item">
      <code>examples/</code>
      <p>Small benchmark cases with reference output plots.</p>
    </div>
  </div>
</section>
