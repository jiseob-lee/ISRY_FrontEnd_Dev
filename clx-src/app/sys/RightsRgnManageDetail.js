/************************************************
 * @파일명 : RightsRgnManageDetail.js
 * @프로그램명 :  
 * @작성자 : Myeong.Jae.Cheol
 * @작성일자: 2023. 1. 19. 오후 6:45:10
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
            
            // 표시할 데이터 가공처리
            var dsList = app.lookup("dsList");
            dsList.getRowDataRanged().forEach(function(row, idx){
                // 단위업무구분명 설정
                var condition = "CMMNS_CD_VALUE == '" + row["UNT_TASKWK_SE_CD"] + "'";
                var untTaskwkSeNm = util.DataSet.getFindRowValue(app, "dsUnitSystem", condition, "CMMNS_CD_VALUE_NM");
                util.DataSet.setValue(app, "dsList", idx, "UNT_TASKWK_SE_NM", untTaskwkSeNm);
                
                // 권한유형구분명 설정
                condition = "CMMNS_CD_VALUE == '" + row["AUTHRT_TYPE_SE_CD"] + "'";
                var authrtTypeSeNm = util.DataSet.getFindRowValue(app, "dsAuthrtType", condition, "CMMNS_CD_VALUE_NM");
                util.DataSet.setValue(app, "dsList", idx, "AUTHRT_TYPE_SE_NM", authrtTypeSeNm);
                
                // 권한상세명 설정
                var dtlNm = makeAuthDtlText(row);
                util.DataSet.setValue(app, "dsList", idx, "DTL_NM", dtlNm);
                
            });
            
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
//    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
//    
//    // 그리드 내 컬럼 유효성 체크
//    if (!util.validate(app, "grdId")) return false;
//    
//    // 저장 서브미션 호출
//    util.Submit.send(app, "subSave", function(pbSuccess){
//        if(pbSuccess){
//            doList("save");
//        }
//    });
}

/**
 * 데이터 삭제 서브미션 호출
 * @param {"ALL" | "SELECT"}  psReqType? 삭제 유형
 */
function doDelete(psReqType) {
    // 삭제유형 기본값 설정
    if (psReqType == undefined) {
        psReqType = "SELECT";
    }
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdList")) return false;
    
    // 삭제 유형 설정
    util.DataMap.setValue(app, "dmDelParam", "REQ_TYPE", psReqType);
    
    if (psReqType == "ALL") {
        // 전체 삭제
        //var vsUserId = util.DataSet.getValue(app, "dsUserInfo", 0, "USER_ID");
        var vsUserId = util.Control.getValue(app, "ipb1");
        
        if (ValueUtil.isNull(vsUserId)) {
            util.Msg.alert(app, "사용자아이디를 확인해주세요.", null, null, "알림");
            return false;
        }
        util.DataMap.setValue(app, "dmDelParam", "USER_ID", vsUserId);
    } else {
        // 선택된 그리드 로우 삭제
        var vnRowIdx = util.Grid.getIndex(app, "grdList");
        util.DataSet.deleteRow(app, "dsList", vnRowIdx);
    }
    
    // 삭제 서브미션 호출
    util.Submit.send(app, "subDelete", function(pbSuccess){
        if(pbSuccess){
            var subDelete = app.lookup("subDelete");
            var resultYn = subDelete.getMetadata("RESULT_OK");
            var resultMsg = "";
            if (resultYn == "N") {
                resultMsg = subDelete.getMetadata("RESULT_MSG");
                util.Msg.alert(app, resultMsg ? resultMsg : "ERR-SRV", null, function() {
                    // do nothing...
                });
            } else {
                // 그리드 목록 재갱신 처리
                doList();
            }
        }
    });
}

/**
 * 권한상세 문구 생성
 * 
 * @param {cpr.data.Row} poRow  선택된 로우
 */
function makeAuthDtlText(poRow) {
    // 변수 초기화
    var dtlText = "";
    var condition = "";
    
    // 시도 선택 여부
    var bSelectSido = true;
    // 시군구 선택 여부
    var bSelectSgg = true;
    // 기관 선택 여부
    var bSelectInst = true;
    
    var untTaskwkSeCd = poRow["UNT_TASKWK_SE_CD"];
    //console.log("=== 단위업무구분코드:", untTaskwkSeCd);
    var ctpvCd = ValueUtil.fixNull(poRow["CTPV_CD"]);
    //console.log("=== 시도코드:", ctpvCd);
    var sggCd = ValueUtil.fixNull(poRow["SGG_CD"]);
    //console.log("=== 시군구코드:", sggCd);
    var instNo = ValueUtil.fixNumber(poRow["INST_NO"]);
    //console.log("=== 기관번호:", instNo);
    
    // 전체기관일때 처리
    if (instNo == 0) {
        bSelectInst = false;
        
        // 시도가 전체 (A) 인경우 전체로 표시 
        if (ctpvCd == "A") {
            bSelectSido = false;
            bSelectSgg = false;
        } else {
            // 시도가 선택되어 있고 시군구가 전체 (A) 인경우 전체로 표시 
            if (sggCd == "A") {
                bSelectSgg = false;
            }
        }
    } else {
        // 기관번호 존재한 경우 (시도수행기관) 
        if (ctpvCd != "A" && sggCd == "A") {
            bSelectSgg = false;
        }
    }
    
    var ctpvNm = "전체";
    var sggNm = "전체";
    // 1) 시도명 검색
    if (bSelectSido) {
        condition = "UNT_TASKWK_SE_CD == '" + untTaskwkSeCd
                    + "' && CTPV_CD == '" + ctpvCd
                    + "'";
        ctpvNm = util.DataSet.getFindRowValue(app, "dsRgnInstList", condition, "CTPV_NM");
        
        // 2) 시군구명 검색
        if (bSelectSgg) {
            condition = "UNT_TASKWK_SE_CD == '" + untTaskwkSeCd
                    + "' && CTPV_CD == '" + ctpvCd
                    + "' && SGG_CD == '" + sggCd    
                    + "'";
            sggNm = util.DataSet.getFindRowValue(app, "dsRgnInstList", condition, "SGG_NM");
        }
    }
    
    // 3) 기관명 검색
    var instNm = "전체";
    if (bSelectInst) {
        if (bSelectSgg) {
            // 시군구수행기관인 경우
            condition = "UNT_TASKWK_SE_CD == '" + untTaskwkSeCd
                + "' && CTPV_CD == '" + ctpvCd
                + "' && SGG_CD == '" + sggCd
                + "' && INST_NO == '" + instNo
                + "'";    
        } else {
            // 시도수행기관인 경우
            condition = "UNT_TASKWK_SE_CD == '" + untTaskwkSeCd
                + "' && CTPV_CD == '" + ctpvCd
                + "' && INST_NO == '" + instNo
                + "'"; 
        }
        
        instNm = util.DataSet.getFindRowValue(app, "dsRgnInstList", condition, "INST_NM");
    }
    
    // 권한상세 문구 설정
    if (ctpvNm == "전체") {
        // 시도 전체선택시
        dtlText = ctpvNm;
    } else {
        // 시군구수행기관인 경우
        if (bSelectSgg) {
            dtlText = ctpvNm + " > " + sggNm + " > " + instNm;
        } else {
            // 시도수행기관인 경우
            dtlText = ctpvNm + " > " + instNm;
        }
        
    }
    
    return dtlText;
}
exports.makeAuthDtlText = makeAuthDtlText;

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
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */
        
        //OnLoad 서브미션 호출
        util.Submit.send(app, "subOnload", function(pbSuccess){
            if(pbSuccess) {
                // 검색조건값 설정
                var userId = voInitValue.userId;
                util.DataMap.setValue(app, "dmSearch", "USER_ID", userId);
                
                // 초기데이터 OnLoad - 지역별 기관 목록 및 사용자 정보 조회
                util.Submit.send(app, "subOnload2", function(pbSuccess){
                    if(pbSuccess) {
                        // 표시할 데이터 가공처리
                        var dsUserInfo = app.lookup("dsUserInfo");
                        
                        // 단위업무구분명 설정
                        var untTaskwkSeCd = dsUserInfo.getValue(0, "UNT_TASKWK_SE_CD");
                        var condition = "CMMNS_CD_VALUE == '" + untTaskwkSeCd + "'";
                        var untTaskwkSeNm = util.DataSet.getFindRowValue(app, "dsUnitSystem", condition, "CMMNS_CD_VALUE_NM");
                        dsUserInfo.setValue(0, "UNT_TASKWK_SE_NM", untTaskwkSeNm);
                        
                        // 소속기관명 설정
                        var ogdpInstNm = dsUserInfo.getValue(0, "OGDP_INST_NM");
                        if (ValueUtil.isNull(ogdpInstNm)) {
                            var ogdpInstNo = dsUserInfo.getValue(0, "OGDP_INST_NO");
                            condition = "UNT_TASKWK_SE_CD == '" + untTaskwkSeCd
                                + "' && INST_NO == '" + ogdpInstNo
                                + "'"; 
                            ogdpInstNm = util.DataSet.getFindRowValue(app, "dsRgnInstList", condition, "INST_NM");
                            dsUserInfo.setValue(0, "OGDP_INST_NM", ogdpInstNm);
                        }
                        
                        // 사용자 권한 상세정보 조회
                        doList();
                    }
                });
            }
        });
    }
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    app.close();
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    console.log("onComPageIndex1Pagechange");
    
    /**
     * @type cpr.data.DataMap
     */
    var pageInfo = comPageIndex1.getAppProperty("pageInfo");
    console.log(pageInfo.getDatas());
    
    var pageRowCount = util.DataMap.getValue(app, "dmPageInfo", "pageRowCount");
    console.log(pageRowCount);
    
    // 사용자 권한 상세정보 조회
    doList();
}

/*
 * "삭제" 버튼(btnItemDel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnItemDelClick(e){
    var btnItemDel = e.control;

    util.Msg.confirm(app, "부여된 권한을 삭제하시겠습니까?", null, function() {
        doDelete();
    });
}
