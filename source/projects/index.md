---
title: 开源代码与工具
date: 2026-02-08 22:33:00
comments: false
---

<section class="lab-doc-panel is-hero">
  <div class="lab-doc-eyebrow">OPEN-SOURCE CODE</div>
  <h2>平时做研究顺手整理的脚本与工具包</h2>
  <p>把日常算 DFT、跑微磁模拟、做 Wannier90 后处理和批量扫参时反复用到的代码抽出来，整理成几个独立的小仓库，附带测试算例与说明文档。</p>
</section>

<div class="project-grid">
  <article class="project-card bento-card">
    <div class="project-card-top">
      <span class="direction-index">01</span>
      <span class="status-pill is-active">维护中</span>
    </div>
    <h3>qvqe-toolkit</h3>
    <p>用于小分子基态能量计算的 VQE 实验脚本集，封装了粒子数守恒 ansatz、零噪声外推（ZNE）以及 Qiskit / PennyLane 后端调用。</p>
    <div class="project-tags">
      <span class="tag-chip">Python</span>
      <span class="tag-chip">Qiskit</span>
      <span class="tag-chip">PennyLane</span>
    </div>
    <div class="project-card-foot">
      <span class="project-ver">v0.8.2 · MIT</span>
      <a class="project-repo-link" href="https://github.com/bowenphys/qvqe-toolkit" target="_blank" rel="noopener">GitHub 仓库 ↗</a>
    </div>
  </article>

  <article class="project-card bento-card">
    <div class="project-card-top">
      <span class="direction-index">02</span>
      <span class="status-pill is-active">维护中</span>
    </div>
    <h3>dft-mag-analyzer</h3>
    <p>VASP 与 Quantum ESPRESSO 磁性计算后处理脚本，用于自动提取原子磁矩、自旋极化能带、投影态密度（PDOS）与交换耦合参数并直接出图。</p>
    <div class="project-tags">
      <span class="tag-chip">Python</span>
      <span class="tag-chip">ASE</span>
      <span class="tag-chip">Pymatgen</span>
    </div>
    <div class="project-card-foot">
      <span class="project-ver">v1.2.0 · Apache-2.0</span>
      <a class="project-repo-link" href="https://github.com/bowenphys/dft-mag-analyzer" target="_blank" rel="noopener">GitHub 仓库 ↗</a>
    </div>
  </article>

  <article class="project-card bento-card">
    <div class="project-card-top">
      <span class="direction-index">03</span>
      <span class="status-pill is-dev">开发中</span>
    </div>
    <h3>micro-mag-solver</h3>
    <p>基于 LLB 方程与 mumax3 输出的数据分析及求解工具，支持斯格明子质心轨迹追踪、拓扑荷积分、霍尔偏转角拟合与有限温度批量模拟。</p>
    <div class="project-tags">
      <span class="tag-chip">Python</span>
      <span class="tag-chip">CuPy</span>
      <span class="tag-chip">mumax3</span>
    </div>
    <div class="project-card-foot">
      <span class="project-ver">v0.5.4 · MIT</span>
      <a class="project-repo-link" href="https://github.com/bowenphys/micro-mag-solver" target="_blank" rel="noopener">GitHub 仓库 ↗</a>
    </div>
  </article>

  <article class="project-card bento-card">
    <div class="project-card-top">
      <span class="direction-index">04</span>
      <span class="status-pill is-val">测试中</span>
    </div>
    <h3>wannier-postproc</h3>
    <p>基于 Wannier90 紧束缚哈密顿量的光学与输运后处理代码，用于在加密 k 网格上计算二维材料的 Berry 曲率分布、反常霍尔电导与二次谐波（SHG）谱。</p>
    <div class="project-tags">
      <span class="tag-chip">Julia</span>
      <span class="tag-chip">Wannier90</span>
      <span class="tag-chip">NumPy</span>
    </div>
    <div class="project-card-foot">
      <span class="project-ver">v0.6.1 · BSD-3</span>
      <a class="project-repo-link" href="https://github.com/bowenphys/wannier-postproc" target="_blank" rel="noopener">GitHub 仓库 ↗</a>
    </div>
  </article>

  <article class="project-card bento-card">
    <div class="project-card-top">
      <span class="direction-index">05</span>
      <span class="status-pill is-active">稳定版</span>
    </div>
    <h3>phase-atlas-ctl</h3>
    <p>集群上的多维参数扫描与自适应网格加密脚本，支持 Slurm 断点续算，并在跑完后自动汇总能隙闭合位置与收敛情况。</p>
    <div class="project-tags">
      <span class="tag-chip">Python</span>
      <span class="tag-chip">Slurm</span>
      <span class="tag-chip">HDF5</span>
    </div>
    <div class="project-card-foot">
      <span class="project-ver">v1.0.3 · MIT</span>
      <a class="project-repo-link" href="https://github.com/bowenphys/phase-atlas-ctl" target="_blank" rel="noopener">GitHub 仓库 ↗</a>
    </div>
  </article>

  <article class="project-card bento-card">
    <div class="project-card-top">
      <span class="direction-index">06</span>
      <span class="status-pill is-val">测试中</span>
    </div>
    <h3>kubo-cache-bench</h3>
    <p>紧束缚模型线性 Kubo 电导计算的矩阵元缓存测试代码，在扫描化学势与展宽参数时复用速度算符矩阵元，减少重复磁盘读写。</p>
    <div class="project-tags">
      <span class="tag-chip">C++</span>
      <span class="tag-chip">CUDA</span>
      <span class="tag-chip">Kubo</span>
    </div>
    <div class="project-card-foot">
      <span class="project-ver">v0.3.2 · MIT</span>
      <a class="project-repo-link" href="https://github.com/bowenphys/kubo-cache-bench" target="_blank" rel="noopener">GitHub 仓库 ↗</a>
    </div>
  </article>
</div>

<section class="lab-doc-panel project-skeleton">
  <div class="lab-doc-eyebrow">目录约定</div>
  <div class="skeleton-grid">
    <div class="skeleton-item">
      <code>README.md</code>
      <p>环境依赖、物理量单位约定与快速运行示例。</p>
    </div>
    <div class="skeleton-item">
      <code>configs/</code>
      <p>测试用的输入参数文件与 Slurm 提交脚本模板。</p>
    </div>
    <div class="skeleton-item">
      <code>scripts/</code>
      <p>批处理计算、收敛测试与数据提取脚本。</p>
    </div>
    <div class="skeleton-item">
      <code>examples/</code>
      <p>几分钟内能跑完的最小算例及对应的参考输出图。</p>
    </div>
  </div>
</section>
