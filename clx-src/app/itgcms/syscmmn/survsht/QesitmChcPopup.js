/************************************************
 * @파일명 : QesitmChcPopup.js
 * @프로그램명 :  
 * @작성자 : kim.seong.gyu
 * @작성일자: 2022. 5. 10. 오전 10:30:40
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : Kim.Myeong.hee 2022-07-21
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var voInitValue = "";
//=================================================================================
// [Function]
//=================================================================================     

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    voInitValue = app.getHostProperty("initValue");
        
    //voInitValue["QUSTNB_RELM_MNG_NO"])
        
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            doList();
        }
    });
}

/*
 * "선택" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    var vaCheckRows = app.lookup("grdList").getCheckRowIndices();
    var vaRowData = [];
    
    vaCheckRows.forEach(function(idx){
        var voRowData = app.lookup("grdList").getRow(idx).getRowData();
        voRowData["QUSTNB_MNG_NO"] = voInitValue["QUSTNB_MNG_NO"];
        voRowData["QUSTNB_RELM_MNG_NO"] = voInitValue["QUSTNB_RELM_MNG_NO"];
        voRowData["QUSTNB_RELM_ESNTAL_NM"] = voInitValue["QUSTNB_RELM_ESNTAL_NM"];
        vaRowData.push(voRowData);
    });
    
    var object = {
        rowDatas : vaRowData
    }
    //console.log(object);
    app.close(object);
}

/*
 * 버튼(btnSearch)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSearchClick(e){
    var btnSearch = e.control;
    doList();
}

/*
 * 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(e){
    var btnReset = e.control;
    util.DataMap.reset(app, "dmSearchParam");
    
}

/*
 * "닫기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    app.close();
}

/*
 * 버튼(btnSearch)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSearchClick2(e){
    var btnSearch = e.control;
    doList();
}
