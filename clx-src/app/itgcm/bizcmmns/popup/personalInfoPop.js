/************************************************
 * @파일명 : personalInfoPop.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2023. 2. 1. 오전 10:45:08
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var msCrudType = '';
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

/**
 * 공통코드조회
 */
function fn_callCommCd() {
    /*공통 서비스 호출 (공통코드)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            util.Control.redraw(app, "grpData");
        }
    });
}


/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {
    
    fn_callCommCd(); // 공통코드 조회
    //    console.log(msCrudType);
    
    if (psType == "READ") {
        
        msCrudType = "READ";
        util.Control.setReadOnly(app, true, "grp1");
    } else {
        if (psType == "CREATE") {
            msCrudType = "CREATE";
        } else if (psType == "UPDATE") {
            msCrudType = "UPDATE";
        }
        util.Control.setReadOnly(app, false, ["grpData"]);
    }
    util.Control.redraw(app, "grpData");
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    if(voInitValue){
        
        util.DataMap.setValue(app, "dmSearch", "INDV_IDNTFC_NO"  , voInitValue["INDV_IDNTFC_NO"]);

        if(voInitValue["DATAA_CHG_SE_CD"] != "" && voInitValue["DATAA_CHG_SE_CD"] != undefined || voInitValue["MDFCN_DT"] != "" && voInitValue["MDFCN_DT"] != undefined) {
            
            util.DataMap.setValue(app, "dmSearch", "DATAA_CHG_SE_CD" , voInitValue["DATAA_CHG_SE_CD"]);
            util.DataMap.setValue(app, "dmSearch", "MDFCN_DT"        , voInitValue["MDFCN_DT"]);
            
            app.lookup("subList").action = '/isry/itgcm/casemng/uneart/selectPersonalInfoHistory.do';
        }

        fn_callCommCd();    /* 공통코드조회*/
        
        util.Submit.send(app, "subList", function(pbSuccess) {
            if (pbSuccess) {
                util.Control.redraw(app, "grpData");
            }
        });
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
        util.Control.redraw(app, "grpData");
    }
    
    
    fn_setDtlCrud("READ");
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    app.close();
}
