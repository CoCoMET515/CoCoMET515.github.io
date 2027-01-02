---
layout: article
title: curl
tags:
  - 미분방정식
mathjax: true
aside:
  toc: true
sidebar:
  nav: math
old_titles:
  - curl의 시각화
---

## 물리적 관점

$$dz = \frac{\partial z}{\partial x}\,dx + \frac{\partial z}{\partial y}\,dy$$

$$M = \frac{\partial z}{\partial x},\quad N = \frac{\partial z}{\partial y}$$
컬이 0일 때 z를 위치에너지라고 보면 산맥이 그려질 수 있다.  이 때 $$\vec{v}=(M,N)$$에서 $\vec{v}$는 반중력 구슬이 올라가는 방향이다. 아래 2D 아티팩트에서 화살표는 z증가량과 비례한다.

검은 점에서 측정했을 때

$$F_{x}=M\qquad F_{y}=N\qquad dz=Fds\qquad컬->바람개비$$

<img src="/photos/mydquoxm0-ntvc.png" alt="사진" width="538" height="514" loading="lazy">

## curl = 0 인 경우

<iframe src="/demos/0-mycu01kn.html" title="네 점으로 보는 컬 0" sandbox="allow-scripts allow-forms allow-modals allow-popups" width="100%" height="650" style="border:0"></iframe>

아티팩트에서 화살표에 대한 이해는 [[∂z/∂x, ∂z/∂y 시각화]] 에서 더 할 수 있다. 그냥 기울기는 밑변을 1로 늘린만큼 높이를 늘린 값이다. 

$$\text{curl}=\lim_{\text{넓이}\to0}\frac{\text{한 바퀴 더한 값}}{\text{넓이}}=\frac{\partial N}{\partial x}-\frac{\partial M}{\partial y}$$

<img src="/photos/mycrujde0-0we9.png" alt="사진" width="1600" height="883" loading="lazy">

## curl ≠ 0 인 경우

<iframe src="/demos/artifact-mycu5yfb.html" title="컬이 양수면 회오리" sandbox="allow-scripts allow-forms allow-modals allow-popups" width="100%" height="650" style="border:0"></iframe>

## 체험하기

<iframe src="/demos/v5-myd22qyb.html" title="컬 시뮬레이션 v5" sandbox="allow-scripts allow-forms allow-modals allow-popups" width="100%" height="650" style="border:0"></iframe>

방금은 쌓인 화살표를 위치에너지로 표현했다. 컬(회전)에 대한 감을 느끼려면 운동에너지로 표현해도 될것이다. 편의상 음의 운동에너지는 역방향의 운동에너지라고 생각하자.
