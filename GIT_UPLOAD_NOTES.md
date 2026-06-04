# Git 업로드 메모

이 파일은 이 프로젝트를 Git/GitHub에 업로드할 때 참고하기 위한 작업 메모입니다.

## 현재 상황

- 프로젝트 폴더: `playtap-admin`
- Git 저장소는 이미 초기화되어 있음: `.git` 폴더 존재
- 현재 주요 파일들이 아직 Git에 추가되지 않은 상태임
- `node_modules`와 `dist`는 업로드하지 않는 것이 일반적이며, `.gitignore`에 포함되어 있어야 함

## 업로드 순서

1. 변경 파일 확인

```bash
git status
```

2. 업로드할 파일 추가

```bash
git add .
```

3. 커밋 생성

```bash
git commit -m "Initial commit"
```

4. GitHub에서 새 repository 생성

- GitHub 웹사이트에서 새 repository를 만든다.
- README, .gitignore, license는 GitHub에서 자동 생성하지 않는 편이 충돌을 줄인다.

5. 원격 저장소 연결

```bash
git remote add origin https://github.com/USERNAME/REPOSITORY.git
```

`USERNAME`과 `REPOSITORY`는 실제 GitHub 계정명과 저장소 이름으로 바꾼다.

6. 브랜치 이름을 `main`으로 맞춤

```bash
git branch -M main
```

7. GitHub에 업로드

```bash
git push -u origin main
```

## 업로드 전 확인할 것

- `.gitignore`에 `node_modules`가 포함되어 있는지 확인
- `.gitignore`에 `dist`가 포함되어 있는지 확인
- API 키, 비밀번호, 토큰 같은 민감한 정보가 코드에 들어있지 않은지 확인
- `git status`로 업로드될 파일 목록을 확인

## 자주 생기는 문제

### `remote origin already exists`

이미 원격 저장소가 연결되어 있다는 뜻이다. 현재 연결을 확인한다.

```bash
git remote -v
```

잘못 연결되어 있으면 URL을 수정한다.

```bash
git remote set-url origin https://github.com/USERNAME/REPOSITORY.git
```

### GitHub 로그인 또는 권한 오류

HTTPS 방식으로 push할 때 GitHub 계정 인증이 필요할 수 있다. 비밀번호 대신 Personal Access Token을 요구할 수 있다.

### push가 거절되는 경우

GitHub 저장소에 이미 커밋이 있으면 로컬 기록과 원격 기록이 달라서 거절될 수 있다. 이 경우에는 먼저 원격 상태를 확인하고 병합 또는 재설정 방향을 정해야 한다.
