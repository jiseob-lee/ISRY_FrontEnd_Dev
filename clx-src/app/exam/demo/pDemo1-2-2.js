/************************************************
 * @파일명 : cysns034.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2021. 11. 30. 오후 3:03:35
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/



/*
 * "닫기" 버튼(btnClose3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnClose3Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnClose3 = e.control;
    
    app.close();
}
