---
layout: article
title: curl의 시각화
tags:
  - 미분방정식
mathjax: true
aside:
  toc: true
sidebar:
  nav: math
---

## 전미분

$$dz = \frac{\partial z}{\partial x}\,dx + \frac{\partial z}{\partial y}\,dy$$

$$M = \frac{\partial z}{\partial x},\quad N = \frac{\partial z}{\partial y}$$
컬이 0일 때 z를 위치에너지라고 보면 산맥이 그려질 수 있다.  이 때 $$\vec{v}=(M,N)$$에서 $\vec{v}$는 반중력 구슬이 올라가는 방향이다. 아래 2D 아티팩트에서 화살표는 z증가량과 비례한다.

## curl = 0 인 경우

<iframe src="/demos/0-mycu01kn.html" title="네 점으로 보는 컬 0" sandbox="allow-scripts allow-forms allow-modals allow-popups" width="100%" height="650" style="border:0"></iframe>

<img src="/photos/mycrujde0-0we9.png" alt="사진" width="1600" height="883" loading="lazy">

## curl $$\ne$$ 0 인 경우

<iframe src="/demos/artifact-mycu5yfb.html" title="컬이 양수면 회오리" sandbox="allow-scripts allow-forms allow-modals allow-popups" width="100%" height="650" style="border:0"></iframe>

<iframe src="/demos/v5-myd22qyb.html" title="컬 시뮬레이션 v5" sandbox="allow-scripts allow-forms allow-modals allow-popups" width="100%" height="650" style="border:0"></iframe>
