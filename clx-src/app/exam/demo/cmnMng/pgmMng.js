/************************************************
 * @파일명 : itgcm10050.js
 * @프로그램명 :  
 * @작성자 : Song.Young.Il
 * @작성일자: 2022. 2. 15. 오전 11:19:39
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
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    app.lookup("comfdProgramMng").setup();
    app.lookup("comGridTitle").rowCount = app.lookup("comfdProgramMng").getRowCount();
}


/*
 * 데이터셋에서 update 이벤트 발생 시 호출.
 * 데이터가 수정되는 경우 발생하는 이벤트. 발생 메소드 : setValue, updateRow
 */
function onDsListUpdate(/* cpr.events.CDataEvent */ e){
    /** 
     * @type cpr.data.DataSet
     */
    var dsList = e.control;
    console.log(e.row.getRowData());
   
}


/*
 * 데이터셋에서 update 이벤트 발생 시 호출.
 * 데이터가 수정되는 경우 발생하는 이벤트. 발생 메소드 : setValue, updateRow
 */
function onDsList2Update(/* cpr.events.CDataEvent */ e){
    /** 
     * @type cpr.data.DataSet
     */
    var dsList2 = e.control;
    
    console.log(e.row.getRowData());
}


/*
 * "선택행 일괄적용" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;
    
    var paramVal = app.lookup("nbe1").value;
    app.lookup("comfdProgramMng").setSelectRowBatchData(paramVal);
    
}


/*
 * "데이터 변경 테스트" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    var vcPgmMng = app.lookup("comfdProgramMng");
    
    if(vcPgmMng.dataSet.id == "dsList"){
        vcPgmMng.dataSet = app.lookup("dsList2");
    } else {
        vcPgmMng.dataSet = app.lookup("dsList");
    }
    
    app.lookup("comfdProgramMng").setup();
}

