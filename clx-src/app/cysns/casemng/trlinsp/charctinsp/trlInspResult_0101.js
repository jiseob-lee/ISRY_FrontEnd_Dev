/************************************************
 * @파일명 : aptitudeExplrInsp.js
 * @프로그램명 :  
 * @작성자 : Lee.Sang.Hoon
 * @작성일자: 2022. 11. 15. 오후 3:47:12
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

// 심리검사결과중분류구분코드
var trlInspResultMlsfcSeCd = '0101';

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList() {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            //조회되었습니다.
            util.Msg.notify(app, "INF-M001");
            
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            
            var subSave = app.lookup("subSave");
            
            var trlInspMngNo = subSave.getMetadata("trlInspMngNo");
            var state = subSave.getMetadata("state");
            
            // 수정일때 변경없이 저장을 눌렀을때 심리검사관리번호를 강제로 넣어준다.
            if (ValueUtil.isNull(trlInspMngNo))
            	trlInspMngNo = app.lookup("dmSearch").getValue("TRL_INSP_MNG_NO");
            
            // 반환값(심리검사관리번호,상태) 저장
            var returnValue = {
                trlInspMngNo: trlInspMngNo,
                state: state
            };
            
            // 팝업화면 닫기(반환값 : trlInspMngNo[심리검사관리번호], state[I : 등록, U : 수정, D : 삭제])
            app.close(returnValue);
        }
    });
}

/**
 * 등록화면 구성
 */
function openInsertPage() {
    
    var voDsTrlInspResultMlsfcSeCd = app.lookup("dsTrlInspResultSclasSeCd");
    
    util.Control.setVisible(app, false, "btnDelete");
    
    for (var idx = 0; idx < voDsTrlInspResultMlsfcSeCd.getRowCount(); idx++) {
        app.lookup("dsList").addRowData({
            "TRL_INSP_RESULT_MLSFC_SE_CD": trlInspResultMlsfcSeCd,
            "TRL_INSP_RESULT_SCLAS_SE_CD": voDsTrlInspResultMlsfcSeCd.getValue(idx, "CMMNS_CD_VALUE")
        });
    }
}

/**
 * 수정화면 구성
 * @param {any} voInitValue - 초기값
 */
function openUpdatePage(voInitValue) {
    
    // 초기값 저장
    app.lookup("dmSearch").setValue("TRL_INSP_MNG_NO", voInitValue);
    
    // 조회 서브미션 호출
    doList();
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    var voInitValue = app.getHostProperty("initValue")["TRL_INSP_MNG_NO"];
    
    app.lookup("subOnload").setParameters("trlInspResultMlsfcSeCd", trlInspResultMlsfcSeCd);
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            if (voInitValue) {
                console.log("수정");
                openUpdatePage(voInitValue);
            } else {
                console.log("등록");
                openInsertPage();
            }
        }
    });
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    
    // 저장 서브미션 호출
    doSave();
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e) {
    
    // 팝업화면 닫기
    app.close();
}