---
title: 研究方向
date: 2026-02-08 22:31:00
comments: false
---

<section class="lab-doc-panel is-hero">
  <div class="lab-doc-eyebrow">RESEARCH AREAS</div>
  <h2>围绕二维磁性、拓扑物态与数值计算的几个课题</h2>
  <p>研究工作主要从第一性原理电子结构计算出发，把提取出的磁交换、各向异性和紧束缚参数进一步用于微磁学动力学模拟与非线性光学响应分析，同时也关注量子化学中的变分量子算法。</p>
  <div class="lab-param-strip">
    <span>01 · 量子计算与 VQE</span>
    <span>02 · 第一性原理磁性</span>
    <span>03 · 微磁学与斯格明子</span>
    <span>04 · Wannier 非线性光学</span>
  </div>
</section>

<section id="sector-quantum" class="lab-record-card research-sector-card">
  <div class="sector-head-row">
    <div class="lab-doc-eyebrow">01 · QUANTUM COMPUTING</div>
    <span class="status-pill is-active">进行中</span>
  </div>
  <h3>量子计算与化学模拟：浅层 VQE 与噪声缓解</h3>
  <p>针对近期含噪量子设备（NISQ）线路深度受限的问题，测试带对称性约束的硬件高效 ansatz，评估零噪声外推（ZNE）与读出误差修正对小分子基态能量的改善程度。</p>
  <ul class="lab-protocol-list">
    <li>分子势能面：H₂、LiH、H₂O 等小分子体系在 UCCSD 与浅层 ansatz 下的收敛对比</li>
    <li>组合优化：QAOA 参数初值选取与收敛行为分析</li>
    <li>误差对比：不同门噪声强度、采样次数与经典精确对角化 / DMRG 结果校对</li>
  </ul>
  <div class="lab-metric-line"><span>近期工作</span><span>对称性约束下 ZNE 外推误差测试</span></div>
  <div class="lab-metric-line"><span>相关代码</span><span><a href="/projects/">qvqe-toolkit ↗</a></span></div>
</section>

<section id="sector-first-principles" class="lab-record-card research-sector-card">
  <div class="sector-head-row">
    <div class="lab-doc-eyebrow">02 · FIRST-PRINCIPLES</div>
    <span class="status-pill is-active">进行中</span>
  </div>
  <h3>第一性原理计算：二维范德华磁体与界面效应</h3>
  <p>使用 VASP 与 Quantum ESPRESSO（结合 DFT+U 及自旋轨道耦合），研究 Fe₃GeTe₂ 等层状铁磁材料在过渡金属掺杂、应变和异质界面下的磁性调控与拓扑能带特征。</p>
  <ul class="lab-protocol-list">
    <li>微观磁参数：局域磁矩、海森堡交换作用、磁晶各向异性能（MAE）与界面 DMI 提取</li>
    <li>拓扑电子态：费米面附近的节点线、外尔点与表面态分析</li>
    <li>掺杂与应变：Mn/Co 替位掺杂及面内双轴应变对居里温度的影响</li>
  </ul>
  <div class="lab-metric-line"><span>近期工作</span><span>Mn 掺杂 Fe₃GeTe₂ 的界面 DMI 与表面态计算</span></div>
  <div class="lab-metric-line"><span>相关代码</span><span><a href="/projects/">dft-mag-analyzer ↗</a></span></div>
</section>

<section id="sector-micromagnetics" class="lab-record-card research-sector-card">
  <div class="sector-head-row">
    <div class="lab-doc-eyebrow">03 · MICROMAGNETICS</div>
    <span class="status-pill is-dev">模拟中</span>
  </div>
  <h3>微磁学模拟：磁斯格明子运动与热稳定性</h3>
  <p>把第一性原理算出的磁参数输入 mumax3 与 LLB 求解器，在百纳米尺度模拟自旋轨道矩（SOT）驱动下磁斯格明子的横向霍尔偏转以及室温附近的湮灭过程。</p>
  <ul class="lab-protocol-list">
    <li>斯格明子霍尔效应：电流密度、阻尼系数与空间各向异性调制对霍尔角的影响</li>
    <li>有限温度效应：引入热涨落场后 0–300 K 区间的形态演化与寿命统计</li>
    <li>三维可视化：结合 PyVista 与自写 Blender 插件渲染自旋纹理示意图</li>
  </ul>
  <div class="lab-metric-line"><span>近期工作</span><span>Co/Pd 多层膜温度-电流相图整理</span></div>
  <div class="lab-metric-line"><span>相关代码</span><span><a href="/projects/">micro-mag-solver ↗</a></span></div>
</section>

<section id="sector-wannier" class="lab-record-card research-sector-card">
  <div class="sector-head-row">
    <div class="lab-doc-eyebrow">04 · WANNIER &amp; OPTICS</div>
    <span class="status-pill is-val">整理中</span>
  </div>
  <h3>Wannier 紧束缚与非线性光学响应</h3>
  <p>利用 Wannier90 构造高精度的最大局域化 Wannier 紧束缚哈密顿量，在稠密 k 点网格上计算非中心对称二维半导体的二次谐波产生（SHG）与谷 Berry 曲率。</p>
  <ul class="lab-protocol-list">
    <li>二阶非线性光学：单层 MoS₂ 等过渡金属硫族化合物（TMDC）的 χ⁽²⁾(2ω) 频谱计算</li>
    <li>能谷与量子几何：K / K′ 谷相反的 Berry 曲率分布与反常/谷霍尔电导</li>
    <li>应变响应：单轴拉伸打破三重旋转对称性后的偏振各向异性变化</li>
  </ul>
  <div class="lab-metric-line"><span>近期工作</span><span>WS₂、MoSe₂、WSe₂ 批量计算与收敛复核</span></div>
  <div class="lab-metric-line"><span>相关代码</span><span><a href="/projects/">wannier-postproc ↗</a></span></div>
</section>

<section class="lab-doc-panel">
  <div class="lab-doc-eyebrow">近期工作进展</div>
  <div class="milestone-table-wrap">
    <table class="milestone-table">
      <thead>
        <tr>
          <th>时间</th>
          <th>课题内容</th>
          <th>阶段结果</th>
          <th>状态</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><code>2026 春</code></td>
          <td>对称性约束 VQE 与零噪声外推小分子测试</td>
          <td>发表于 <em>Quantum Inf. Process.</em></td>
          <td><span class="status-pill is-active">已完成</span></td>
        </tr>
        <tr>
          <td><code>2026 夏</code></td>
          <td>Mn 掺杂 Fe₃GeTe₂ 界面 DMI 与拓扑表面态计算</td>
          <td>发表于 <em>Phys. Rev. B</em></td>
          <td><span class="status-pill is-active">已完成</span></td>
        </tr>
        <tr>
          <td><code>2026 秋</code></td>
          <td>一维/二维拓扑超导配对模型有限尺寸标度扫描</td>
          <td>预印本 <em>arXiv:2602.08417</em></td>
          <td><span class="status-pill is-dev">审稿中</span></td>
        </tr>
        <tr>
          <td><code>2026 冬</code></td>
          <td>二维 TMDC 家族应变调控 SHG 后处理代码整理</td>
          <td>开源仓库 <code>wannier-postproc</code></td>
          <td><span class="status-pill is-val">测试中</span></td>
        </tr>
      </tbody>
    </table>
  </div>
</section>
