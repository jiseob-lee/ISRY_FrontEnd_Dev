/************************************************
 * @파일명 : counsScreenPrintDemo.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 3. 17. 오전 11:16:13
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
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb1 = e.control;
    
    var newVal = e.newSelection[0].value;
    if(newVal == "grpBoardDtl"){
        app.lookup("cmnscreenprintbtn").etcPrintGrpId = e.newSelection[0].value;
    } else {
        app.lookup("cmnscreenprintbtn").printContents = e.newSelection[0].value;
    }
    
}
