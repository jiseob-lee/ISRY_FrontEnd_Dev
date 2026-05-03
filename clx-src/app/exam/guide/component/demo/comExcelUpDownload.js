/************************************************
 * @파일명 : comExcelUpDownload.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 3. 24. 오후 2:06:39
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
 * "데이터 삽입" 버튼(btnAdd)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddClick(e) {
    var btnAdd = e.control;
    
    var voDsList = app.lookup("dsList");
    var limitIdx = 10000;
    var vaData = [];
    for (var i = 0; i < limitIdx; i++) {
        var rowData = {
            column1: "column1-" + i,
            column2: "column2-" + i,
            column3: "column3-" + i,
            column4: "column4-" + i,
            column5: "column5-" + i,
            column6: "column6-" + i
        }
        vaData.push(rowData);       
    }
    
    voDsList.build(vaData);
    app.lookup("comGridTitle").rowCount = voDsList.getRowCount();
    app.lookup("comGridTitle").redraw();    
   
}

/*
 * 사용자 정의 컨트롤에서 btn-click 이벤트 발생 시 호출.
 * 버튼 클릭이벤트
 */
function onCombtnexcelupload1BtnClick(e){
    var combtnexcelupload1 = e.control;
    
    e.preventDefault();
}
