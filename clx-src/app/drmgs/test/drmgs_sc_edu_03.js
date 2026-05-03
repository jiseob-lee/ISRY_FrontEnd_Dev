/************************************************
 * @파일명 : drmgs_test01_regiPop.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2021. 12. 2. 오전 9:51:37
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/


/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onRdb2ItemClick(/* cpr.events.CItemEvent */ e){
    /** 
     * @type cpr.controls.RadioButton
     */
    var rdb2 = e.control;
    
    app.lookup("rdb3").clearSelection();
    app.lookup("grp9").visible = true;
}


/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onRdb3ItemClick(/* cpr.events.CItemEvent */ e){
    /** 
     * @type cpr.controls.RadioButton
     */
    var rdb3 = e.control;
    
    app.lookup("rdb2").clearSelection();
     app.lookup("grp9").visible = false; 
}


/*
 * 인풋 박스에서 input 이벤트 발생 시 호출.
 * 입력상자에 보여주는 텍스트가 키보드로부터 입력되어 변경되었을때 발생하는 이벤트.
 */
function onIpb8Input(/* cpr.events.CKeyboardEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb8 = e.control;
    
    app.lookup("rdb2").selectItemByValue("value4");
    onRdb2ItemClick(e);
}
