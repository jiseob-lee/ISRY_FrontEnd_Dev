/************************************************
 * @파일명 : atendComplPreconMng.js
 * @프로그램명 :  
 * @작성자 : Lee.Hye.Sun
 * @작성일자: 2023. 6. 26. 오후 5:35:01
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var isSave = false;
var userNm = util.Auth.getUserInfo(app, "USER_NM");
var mobile = util.Auth.getUserInfo(app, "MOBILE");
var enfsnNo = util.Auth.getUserInfo(app, "ENFSN_NO");
var userId = util.Auth.getUserInfo(app, "USER_ID");
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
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
 * 데이터 저장
 */
function doSave(){
	
	// 그리드 내 컬럼 유효성 체크
	if (!util.validate(app, "grdList")) return false;

	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			doList("save");
			setDtlCrud("READ");
		}
	});
}


/**
 * 전달받은 데이터 세팅
 */
function setDtlData(psType, poData){
	
    util.Submit.send(app, "subOnload", function(pbSuccess){
        
        var voDsList = app.lookup("dsList");
        var voDmParam = app.lookup("dmParam");
        
        voDmParam.build(poData);
        voDmParam.setValue("LOGIN_NM", userNm);
        voDmParam.setValue("LOGIN_TELNO", mobile);
        voDmParam.setValue("PIC_NO", enfsnNo);
        voDmParam.setValue("USER_ID", userId);
        
        doList();
        
    });
}
exports.setDtlData = setDtlData;


/**
 * CRUD 구성
 */
function setDtlCrud(psType){
	var voHostApp = app.getHostAppInstance();
	var voDsList = app.lookup("dsList");
	
	if (psType == "READ"){
		util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, true, ["btnRevise"]);
        util.Control.setReadOnly(app, true, "grpData");
        
	} else if (psType == "UPDATE"){
        util.Control.setVisible(app, false, ["btnRevise", ]);
	    util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
        util.Control.setReadOnly(app, false, ["comBtnGrid1", "grpData"]);
	    
	}
}


//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){

}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
	if (util.Grid.isModified(app, "grdId", "CRM")) {
		return false;
	}
	
	// 조회조건 유효성 체크
	if(!util.validate(app, "grpSearch")) return false;
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
}

/*
 * "대상자정보" 버튼(btnAdd2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd2Click(e){
    var btn2 = e.control;
    
    var sTrprInfoNo       = util.DataMap.getValue(app, "dmParam", "TRPR_INFO_NO")
//    var sTrmnCaseMngNo    = util.DataMap.getValue(app, "dmParam", "TRMN_CASE_MNG_NO");
//    var sTrmnCaseMngOdrno = util.DataMap.getValue(app, "dmParam", "TRMN_CASE_MNG_ODRNO");
    
    var type = "READ"; // 화면속성 설정 

    if(ValueUtil.isNull(sTrprInfoNo)) {
        var sCaseTrprTypeSeCd = "13"; // 사례대상자유형구분코드 13(사례등록대상자)
        type = "CREATE";

//    } else {
//        if(!ValueUtil.isNull(sTrmnCaseMngNo) && !ValueUtil.isNull(sTrmnCaseMngOdrno)) {
//            //type = "READ_ONLY";
//        }
    }
    var picYn = true; // 담당자여부

    if(!picYn && type != "CREATE"){ // 담당자가 아님 && 신규생성이 아님
        //type = "READ_ONLY";
    }

    var detailUrl    = "app/itgcm/bizcmmns/popup/trprInqInsertPop";
    var detailTtile  = "대상자 정보"
    var voInitValue   = {"type"                : type,
                         "TRPR_INFO_NO"        : sTrprInfoNo,
//                         "TRMN_CASE_MNG_NO"    : sTrmnCaseMngNo,
//                         "TRMN_CASE_MNG_ODRNO" : sTrmnCaseMngOdrno,
                         "CASE_TRPR_TYPE_SE_CD": sCaseTrprTypeSeCd
                        };

    util.Dialog.open(app, detailUrl, detailTtile, 1200, 1000, function(e){

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if (!ValueUtil.isNull(voReturnVal)){
            util.DataSet.setValue(app, "dsDetailInfo", 0, "TRPR_INFO_NO"        , voReturnVal["TRPR_INFO_NO"]);         //대상자번호
            util.DataSet.setValue(app, "dsDetailInfo", 0, "TRPR_NM_ENCPT"       , voReturnVal["TRPR_NM"]);              //대상자명

        }
    }, voInitValue);
    
}

/*
 * "원스크린" 버튼(btnAdd3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd3Click(e){
    var sTrprInfoNo = util.DataMap.getValue(app, "dmParam", "TRPR_INFO_NO");

    if(ValueUtil.isNull(sTrprInfoNo)) {
        util.Msg.alert(app, "선택된 대상자가 존재하지 않습니다.");
        return false;
    }

    var sendValue = {"TRPR_INFO_NO" : sTrprInfoNo};

    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_008", "원스크린", 1200, 760, function() {}, sendValue);
    
    
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e){
    var btnRevise = e.control;
    app.lookup("grdList").selectRows(0);
    setDtlCrud("UPDATE");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    setDtlCrud("READ");
    doList();
}

/*
 * "목록" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var voHostApp = app.getHostAppInstance();
    
    isSave = true;
    
    if (voHostApp.hasAppMethod("selectMdiItem")){
        voHostApp.callAppMethod("selectMdiItem", 1, isSave);
    }
    setDtlCrud("READ")   
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid1Insert2(e){
    var comBtnGrid1 = e.control;
    
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    var grdList = app.lookup("grdList");
    var dsList = app.lookup("dsList");
    var ret = "";
    
    for(var idx = 0; idx < dsList.getRowCount()-1; idx++){
        for(var j = idx +1 ; j < dsList.getRowCount(); j++){
            if ((dsList.getValue(idx, "SEMSTR_SE_CD") == dsList.getValue(j, "SEMSTR_SE_CD")) &&
                   dsList.getValue(idx, "RPT_MM") == dsList.getValue(j, "RPT_MM")){
               util.Msg.alert(app, j + 1 + "행을 확인해주세요. 학기와 해당 월이 중복되었습니다.");        
               return false;
            }
        }
    }

    doSave();

}

