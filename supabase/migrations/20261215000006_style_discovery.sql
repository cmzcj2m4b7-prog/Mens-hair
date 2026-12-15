alter table public.styles
  add column if not exists hair_types text[] not null default '{}',
  add column if not exists images jsonb not null default '[]'::jsonb;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'styles_images_array_check'
      and conrelid = 'public.styles'::regclass
  ) then
    alter table public.styles
      add constraint styles_images_array_check
      check (jsonb_typeof(images) = 'array');
  end if;
end
$$;

update public.styles
set tags = array_append(tags, '내추럴')
where id = 'parting-perm'
  and not ('내추럴' = any(tags));

update public.articles
set cat = '가이드',
    title = '가벼운 질감 스타일링 가이드',
    dek = '앞머리와 끝선의 무게를 덜어 내는 스타일을 볼 때 확인할 점을 정리했습니다.',
    body = array[
      '가벼운 인상의 스타일은 앞머리의 숱과 끝선의 층을 어떻게 정리하는지에 따라 분위기가 달라집니다. 사진을 고를 때는 정면뿐 아니라 옆선도 함께 확인해 보세요.',
      '볼륨을 원하는 위치와 앞머리가 이마를 덮는 정도를 정리해 두면 디자이너와 상담하기 쉽습니다. 모질과 모량에 따라 같은 사진도 결과가 달라질 수 있습니다.',
      '집에서 손질할 때는 제품 설명을 확인하고 적은 양부터 사용하세요. 두피 자극이나 손상이 계속되면 제품 사용을 중단하고 전문가에게 문의하세요.'
    ],
    product_ids = '{}'
where id = 'spring-2027-light-hair';

update public.articles
set cat = '가이드',
    title = '좋은 컷을 고를 때 확인할 것',
    dek = '사진에서 앞머리, 옆선, 뒷머리를 함께 살펴보는 방법을 소개합니다.',
    read_time = '4분',
    body = array[
      '마음에 드는 스타일을 찾았다면 정면 사진만 보지 말고 옆선과 뒷머리의 길이도 확인해 보세요. 여러 각도가 있으면 원하는 실루엣을 전달하기 쉽습니다.',
      '같은 스타일 이름이라도 모질, 모량, 두상에 따라 결과가 달라집니다. 사진은 방향을 공유하는 참고 자료로 사용하고, 세부 길이는 디자이너와 상담하세요.',
      '평소 손질에 쓸 수 있는 시간과 사용하는 제품을 미리 이야기하면 관리하기 쉬운 형태로 조정하는 데 도움이 됩니다.'
    ],
    product_ids = '{}'
where id = 'seongsu-designer-talk';
