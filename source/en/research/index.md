---
title: Research
date: 2026-02-08 22:37:00
comments: false
lang: en
---

<section class="lab-doc-panel is-hero">
  <div class="lab-doc-eyebrow">RESEARCH AREAS</div>
  <h2>2D magnetism, topological states, and numerical methods</h2>
  <p>My research starts from first-principles electronic structure calculations, feeding exchange, anisotropy, and tight-binding parameters into micromagnetic dynamics and nonlinear optical response, alongside work on variational quantum algorithms.</p>
  <div class="lab-param-strip">
    <span>01 · Quantum Computing</span>
    <span>02 · First-Principles Magnetism</span>
    <span>03 · Micromagnetics</span>
    <span>04 · Wannier &amp; Nonlinear Optics</span>
  </div>
</section>

<section id="sector-quantum" class="lab-record-card research-sector-card">
  <div class="sector-head-row">
    <div class="lab-doc-eyebrow">01 · QUANTUM COMPUTING</div>
    <span class="status-pill is-active">ACTIVE</span>
  </div>
  <h3>Quantum Computing: Shallow VQE &amp; Error Mitigation</h3>
  <p>Testing symmetry-constrained hardware-efficient ansätze for shallow NISQ circuits, and quantifying how zero-noise extrapolation (ZNE) and readout mitigation improve small-molecule ground-state energies.</p>
  <ul class="lab-protocol-list">
    <li>Molecular dissociation: H₂, LiH, and H₂O benchmarks across UCCSD and shallow circuits</li>
    <li>Combinatorial optimization: QAOA initialization and convergence behavior</li>
    <li>Validation: comparing noisy simulator shots against exact diagonalization and DMRG</li>
  </ul>
  <div class="lab-metric-line"><span>Current work</span><span>Symmetry-preserving ZNE error benchmarks</span></div>
  <div class="lab-metric-line"><span>Repository</span><span><a href="/en/projects/">qvqe-toolkit ↗</a></span></div>
</section>

<section id="sector-first-principles" class="lab-record-card research-sector-card">
  <div class="sector-head-row">
    <div class="lab-doc-eyebrow">02 · FIRST-PRINCIPLES</div>
    <span class="status-pill is-active">ACTIVE</span>
  </div>
  <h3>First-Principles Magnetism: Layered van der Waals Magnets</h3>
  <p>Using VASP and Quantum ESPRESSO (DFT+U with spin-orbit coupling) to study magnetic tuning and topological band features in layered ferromagnets such as Fe₃GeTe₂ under doping and strain.</p>
  <ul class="lab-protocol-list">
    <li>Magnetic parameters: local moments, Heisenberg exchange, MAE, and interfacial DMI</li>
    <li>Topological bands: nodal lines, Weyl crossings, and surface states near E_F</li>
    <li>Doping &amp; strain: effects of transition-metal substitution and biaxial strain on T_C</li>
  </ul>
  <div class="lab-metric-line"><span>Current work</span><span>Interfacial DMI and surface states in Mn-doped Fe₃GeTe₂</span></div>
  <div class="lab-metric-line"><span>Repository</span><span><a href="/en/projects/">dft-mag-analyzer ↗</a></span></div>
</section>

<section id="sector-micromagnetics" class="lab-record-card research-sector-card">
  <div class="sector-head-row">
    <div class="lab-doc-eyebrow">03 · MICROMAGNETICS</div>
    <span class="status-pill is-dev">SIMULATING</span>
  </div>
  <h3>Micromagnetics: Skyrmion Motion &amp; Thermal Stability</h3>
  <p>Feeding DFT magnetic parameters into mumax3 and LLB solvers to simulate current-driven skyrmion Hall deflection and thermally assisted annihilation across 0–300 K.</p>
  <ul class="lab-protocol-list">
    <li>Skyrmion Hall effect: Hall-angle dependence on current density, damping, and anisotropy gradients</li>
    <li>Thermal fluctuations: skyrmion lifetime statistics and melting near room temperature</li>
    <li>3D visualization: spin-texture rendering workflows in PyVista and Blender</li>
  </ul>
  <div class="lab-metric-line"><span>Current work</span><span>Temperature–current stability map in Co/Pd multilayers</span></div>
  <div class="lab-metric-line"><span>Repository</span><span><a href="/en/projects/">micro-mag-solver ↗</a></span></div>
</section>

<section id="sector-wannier" class="lab-record-card research-sector-card">
  <div class="sector-head-row">
    <div class="lab-doc-eyebrow">04 · WANNIER &amp; OPTICS</div>
    <span class="status-pill is-val">TESTING</span>
  </div>
  <h3>Wannier Tight-Binding &amp; Nonlinear Optical Response</h3>
  <p>Building maximally localized Wannier tight-binding models to compute second-harmonic generation (SHG) spectra and valley Berry curvature on dense k-meshes in non-centrosymmetric 2D semiconductors.</p>
  <ul class="lab-protocol-list">
    <li>SHG spectra: frequency-dependent χ⁽²⁾(2ω) tensors in monolayer MoS₂ and 2D TMDCs</li>
    <li>Valley geometry: contrasting Berry curvature peaks at K and K′ valleys</li>
    <li>Strain tuning: polarization anisotropy under symmetry-breaking uniaxial strain</li>
  </ul>
  <div class="lab-metric-line"><span>Current work</span><span>k-mesh convergence checks across WS₂, MoSe₂, and WSe₂</span></div>
  <div class="lab-metric-line"><span>Repository</span><span><a href="/en/projects/">wannier-postproc ↗</a></span></div>
</section>

<section class="lab-doc-panel">
  <div class="lab-doc-eyebrow">RECENT PROGRESS</div>
  <div class="milestone-table-wrap">
    <table class="milestone-table">
      <thead>
        <tr>
          <th>Period</th>
          <th>Topic</th>
          <th>Output</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><code>Spring 2026</code></td>
          <td>Symmetry-preserving VQE &amp; ZNE molecular benchmarks</td>
          <td>Published in <em>Quantum Inf. Process.</em></td>
          <td><span class="status-pill is-active">PUBLISHED</span></td>
        </tr>
        <tr>
          <td><code>Summer 2026</code></td>
          <td>Interfacial DMI &amp; topological states in Mn-doped Fe₃GeTe₂</td>
          <td>Published in <em>Phys. Rev. B</em></td>
          <td><span class="status-pill is-active">PUBLISHED</span></td>
        </tr>
        <tr>
          <td><code>Autumn 2026</code></td>
          <td>Finite-size scaling scans for topological pairing models</td>
          <td>Preprint <em>arXiv:2602.08417</em></td>
          <td><span class="status-pill is-dev">UNDER REVIEW</span></td>
        </tr>
        <tr>
          <td><code>Winter 2026</code></td>
          <td>Strain-tuned SHG post-processing scripts for 2D TMDCs</td>
          <td>Repository <code>wannier-postproc</code></td>
          <td><span class="status-pill is-val">TESTING</span></td>
        </tr>
      </tbody>
    </table>
  </div>
</section>
