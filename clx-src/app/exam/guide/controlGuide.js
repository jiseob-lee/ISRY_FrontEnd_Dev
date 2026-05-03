/************************************************
 * @파일명 : controlGuide.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 4. 21. 오전 11:24:13
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 


//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * "새창으로 열기" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e){
    var btn6 = e.control;
    
    util.Dialog.windowOpen(app, "app/exam/guide/controlGuide", null, null, null, null, null, null, false);
}


/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
     app.lookup("lcb3").style.combo.css("width", "230px");
}

/*
 * "유효성 체크" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grd1")) return false;
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb11SelectionChange(e){
    var cmb11 = e.control;
    var cmb12 = app.lookup("cmb12");
    
    var childItemCnt = cmb12.getItemCount();
    
    // filter된 아이템 값이 없을 경우에
    if(childItemCnt == 1){
        cmb12.selectItem(0);
    } else {
        if(cmb12.value == "empty") cmb12.clearSelection();
    }
}
