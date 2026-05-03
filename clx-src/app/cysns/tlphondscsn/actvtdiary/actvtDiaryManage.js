/************************************************
 * @파일명 : 스크롤 프레임.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2021. 12. 6. 오후 2:39:19
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - [2022. 06. 28.] Cha.Yoon.Hee 디자인 수정
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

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


/**
 * 팝업 조건에 따라 CRUD 적용
 * @param String psType
 */
function setCrud(psType){
    
    if(psType == "CREATE"){
        util.Control.setVisible(app, true,  ["btnDtlSave", "btnDtlCancel"]);
        util.Control.setVisible(app, false, ["btnDtlRevise", "btnDtlDelete"]);
        util.Control.setReadOnly(app, false, "grpData");
        
        util.Control.setEnable(app, true, "btn3");
        
    } else if(psType == "READ"){
        
        util.Control.setVisible(app, false,  ["btnDtlSave", "btnDtlCancel"]);
        util.Control.setVisible(app, true, ["btnDtlRevise", "btnDtlDelete"]);
        util.Control.setReadOnly(app, true, "grpData");
        util.Control.setEnable(app, false, "btn3");
    } else if(psType == "UPDATE"){
        
        util.Control.setVisible(app, true, ["btnDtlSave", "btnDtlCancel"]);
        util.Control.setVisible(app, false, ["btnDtlRevise", "btnDtlDelete"]);
        util.Control.setReadOnly(app, false, "grpData");
        util.Control.setEnable(app, true, "btn3");
    }
    
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
        
    var voInitValue = app.getHostProperty("initValue");
    
    if(voInitValue["type"]){
        
        var crudType = voInitValue["type"];
        console.log(voInitValue["data"]);
        setCrud(crudType);
    }
}


/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlClose = e.control;
    app.close();
}


/*
 * "수정" 버튼(btnDtlRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlReviseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlRevise = e.control;
    setCrud("UPDATE");
}


/*
 * "취소" 버튼(btnDtlCancel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCancelClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlCancel = e.control;
    setCrud("READ");
}


/*
 * "지원대상자선택" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn3 = e.control;
    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_009", "사례대상자 검색", 940, 600);
}
