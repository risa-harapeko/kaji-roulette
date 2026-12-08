/** localStorage が使えないときの表示（要件 FR-04） */
export function StorageNotice() {
  return (
    <p role="alert" className="card bg-danger-soft error-text">
      <span aria-hidden="true">⚠️ </span>
      このブラウザではデータを保存できません。ページを閉じたり移動したりすると、入力した内容が消えることがあります。
    </p>
  );
}
