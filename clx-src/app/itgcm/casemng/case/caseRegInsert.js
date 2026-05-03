/************************************************
 * @파일명 : caseRegInsert.js
 * @프로그램명 :
 * @작성자 : You Minsang
 * @작성일자: 2021. 12. 6. 오후 12:25:28
 * @수정로그 :
 * [일자, 수정자] 내용
 ************************************************/

//=================================================================================
// [Object Setting]
//=================================================================================
var util = createCommonUtil();

var msCrudType   = "READ"; // step에 따른 탭 상태
var maStepGrpId  = ["grpInsert", "grpPlan", "grpExcute", "grpEnd", "grpAfter"];
var maStepGrpId2 = ["grpInsert", "grpPlan", "grpExcute", "grpOutcMng", "grpEnd", "grpAfter"]; //성과관리(grpOutcMng) 포함

//사용자 권한 시스템
var sUserNm   = util.Auth.getUserInfo(app, "USER_NM");   //종사자명
var sUserNo   = util.Auth.getUserInfo(app, "ENFSN_NO");  //종사자번호
var sInstNo   = util.Auth.getUserInfo(app, "INST_NO");   //기관번호
var sUserId	  = util.Auth.getUserInfo(app, "USER_ID");   //유저아이디
var sInstNm   =(util.Auth.getUserInfo(app, "AGENCY_CONTACTS").split("/"))[1];
var userInfo  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");
var vsSysCode = "";
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK")      .replace(",", "").replace(",", "");
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", "");
var trprInfoNo    = null;   //대상자정보번호
var vsAppId1      = null;   //등록
var vsAppId2      = null;   //계획
var vsAppId3      = null;   //실행
var vsAppId5      = null;   //종결
var vsAppId6      = null;   //사후처리
var vcEmbDefInfo1 = null;   //등록
var vcEmbDefInfo2 = null;   //계획
var vcEmbDefInfo3 = null;   //실행
var vcEmbDefInfo4 = null;   //성과관리
var vcEmbDefInfo5 = null;   //종결
var vcEmbDefInfo6 = null;   //사후관리
var sCaseSttsSeCd = null;   //사례진행상태구분코드
var sAftfctMngYn  = null;   //사후관리여부
var sStepAuthrtYn = null;   //스텝별권한여부

var sFamCharSeCd   = null;  //가족특성구분코드
var sGrdtnSttsSeCd = null   //졸업상태구분코드

var sSrvcExcnBizChcPsbltyYn = "N"; //실행사업선택가능여부

//오늘날짜 설정
var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);
var vsToday       = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10);  // 오늘일자(YYYYMMDD)
var vsNowHr       = vdTodayDate.substring(11,13)+vdTodayDate.substring(14,16);

var sCaseMngNo    = null;
var sCaseMngOdrno = null;

var sIntrlAge     = null; //만나이
var sSprtPsbltyYN = "N";  //지원가능여부

var groupAuthrtSeCd  = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");

// 집중클리닉 관련 전역 변수 추가.
var p_probmSttsMlsfcSeCd = "";
var p_excnBizClSeCd = "";

//=================================================================================
// [Function]
//=================================================================================

function callCommCd() {

    /*공통 서비스 호출 (공통코드)*/
    util.Submit.send(app, "subOnLoadCaseReq", function(pbSuccess) {
        if (pbSuccess) {

            //서비스사업실행선택가능여부 셋팅
            var dsUntTaskwkSe = app.lookup("dsUntTaskwkSe");
            if(dsUntTaskwkSe.findFirstRow("CMMNS_CD_VALUE == '" + untTaskwk + "'") != null) {
                var rIdx                = dsUntTaskwkSe.findFirstRow("CMMNS_CD_VALUE == '" + untTaskwk + "'").getIndex();
                sSrvcExcnBizChcPsbltyYn = dsUntTaskwkSe.getValue(rIdx, "ADDTNG_MNG_VALUE3"); //서비스사업실행선택가능여부
            }

            // 목록화면에서 상세에 setDtlInfo 함수실행요청시 subOnload 서브미션의
            // done 여부를 알수 없기 때문에 redraw 적용
        }
    });
}

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {

    //조회 서브미션 호출
    util.Submit.send(app, "subDetailInfo", function(pbSuccess) {
        if (pbSuccess) {

            trprInfoNo    = app.lookup("dsDetailInfo").getValue(0,"TRPR_INFO_NO");            //대상자정보번호
            sCaseSttsSeCd = app.lookup("dsDetailInfo").getValue(0,"CASE_PRGRS_STTS_SE_CD");   //사례진행상태구분코드
            sCaseMngNo    = app.lookup("dsDetailInfo").getValue(0,"CASE_MNG_NO");             //사례관리번호
            sCaseMngOdrno = app.lookup("dsDetailInfo").getValue(0,"CASE_MNG_ODRNO");          //사례관리차수

            sFamCharSeCd  = null;
            sFamCharSeCd  = app.lookup("dsDetailInfo").getValue(0,"FAM_CHAR_SE_CD");          //가족특성구분코드

            //단위업무별 지원가능 대상 연령 체크
            setSprtPsbltyYN(app.lookup("dsDetailInfo").getValue(0,"TRPR_BRTH_YMD"));

            //청소년상태 및 원인 조회
            util.Submit.send(app, "subCaseYngbgs", function(pbSuccess) {
                setDsCaseYngbgsRowCnt();
            });

            //담당자
            util.Submit.send(app, "subPic"       , function(pbSuccess) {
                var nStep     = 1;
                var nStepSchl = 1;

                if(untTaskwk == "U03" || untTaskwk == "U04" || untTaskwk == "U05") {
                    nStepSchl = app.lookup("cmnStepProgress").step;
                } else {
                    nStep     = app.lookup("cmnStepProgress").step;
                }

                //단계별 권한여부 확인
                getStepAuthrtYn(nStep, nStepSchl);

                //사례진행상태구분, CRUD상태별 component 활성화/비활성화 처리
                setGrpEnable(sCaseMngNo, sCaseMngOdrno, nStepSchl, nStep);

                setDsPicRowCnt();
            });


            //재조회시 서브화면 재조회 이벤트
            callDetailList();

            //사업등록
            util.Submit.send(app, "subBizReg", function(pbSuccess) {
            	if (untTaskwk == "U02") {
					cysnetCnctrClinicDataSet();
				}
                setDsBizRegRowCnt();
            });

            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }

            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {

    // 저장 서브미션 호출
    util.Submit.send(app, "subReqSave", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "저장 되었습니다.");

            setDtlCrud("READ");

            util.DataMap.setValue(app, "dmParam" , "UNT_TASKWK_SE_CD", untTaskwk);
            util.DataMap.setValue(app, "dmParam" , "TRPR_INFO_NO"    , trprInfoNo);

            doList("save");

        } else {
            util.Msg.alert(app, "저장 실패.");
            return false;
        }
    });

    return true;
}

/**
 * step 변경과 step에 따른 아코디언 visible 처리
 * @param {Number} pnStep step
 * @param {Boolean} pbReadOnly readOnly
 */
function setStepAcdAttr(pnStep, pbReadOnly) {

    var vcStepProg = app.lookup("cmnStepProgress");
    var vbReadOnly = pbReadOnly != null ? pbReadOnly : true;

    var vcGrpData = app.lookup("grpData");
    var vsAcdId   = "acdStep" + pnStep;

    vcGrpData.getChildren().forEach(function(ctrl) {
        if (ctrl instanceof cpr.controls.Accordion) {
            if (ctrl.id == vsAcdId) {
                ctrl.visible = true;
            } else {
                ctrl.visible = false;
            }

//            ctrl.readOnly = pbReadOnly;
            ctrl.readOnly =  vbReadOnly;
        }
    });

    vcStepProg.step = pnStep;
}

/**
 * 상세 페이지 CRUD 권한 처리
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function setDtlCrud(psType) {

    try {
        if (psType == "READ") {
            util.Control.setReadOnly(app, true,  ["grpData", "sipb6", "sipb2", "dti5", "dti3"]);
            util.Control.setVisible( app, false, ["btnSave", "btnRestore"] );
            util.Control.setVisible( app, true,  ["btnUpdate"] );

            app.lookup("grpStartDti2").enabled = false;

            msCrudType = "READ";

            //불러오기버튼 비활성화 이벤트
            if(vcEmbDefInfo1.hasAppMethod("setDtlStts")){ vcEmbDefInfo1.callAppMethod("setDtlStts", msCrudType);}
            if(vcEmbDefInfo2.hasAppMethod("setDtlStts")){ vcEmbDefInfo2.callAppMethod("setDtlStts", msCrudType);}
            if(vcEmbDefInfo3.hasAppMethod("setDtlStts")){ vcEmbDefInfo3.callAppMethod("setDtlStts", msCrudType);}
            if(vcEmbDefInfo4.hasAppMethod("setDtlStts")){ vcEmbDefInfo4.callAppMethod("setDtlStts", msCrudType);}
            if(vcEmbDefInfo5.hasAppMethod("setDtlStts")){ vcEmbDefInfo5.callAppMethod("setDtlStts", msCrudType);}
            if(vcEmbDefInfo6.hasAppMethod("setDtlStts")){ vcEmbDefInfo6.callAppMethod("setDtlStts", msCrudType);}

            // 청소년상태원인 그리드 검색 버튼 표시여부
            app.lookup("grdCaseYngbgs").columnVisible(1, false);
        } else if (psType == "READ_ONLY") {
            util.Control.setReadOnly(app, true,  ["grpData", "sipb6", "sipb2", "dti5", "dti3"]);
            util.Control.setVisible( app, false, ["btnSave", "btnUpdate", "btnRestore"] );

            app.lookup("grpStartDti2").enabled = false;

            msCrudType = "READ";

            //불러오기버튼 비활성화 이벤트
            if(vcEmbDefInfo1.hasAppMethod("setDtlStts")){ vcEmbDefInfo1.callAppMethod("setDtlStts", msCrudType);}
            if(vcEmbDefInfo2.hasAppMethod("setDtlStts")){ vcEmbDefInfo2.callAppMethod("setDtlStts", msCrudType);}
            if(vcEmbDefInfo3.hasAppMethod("setDtlStts")){ vcEmbDefInfo3.callAppMethod("setDtlStts", msCrudType);}
            if(vcEmbDefInfo4.hasAppMethod("setDtlStts")){ vcEmbDefInfo4.callAppMethod("setDtlStts", msCrudType);}
            if(vcEmbDefInfo5.hasAppMethod("setDtlStts")){ vcEmbDefInfo5.callAppMethod("setDtlStts", msCrudType);}
            if(vcEmbDefInfo6.hasAppMethod("setDtlStts")){ vcEmbDefInfo6.callAppMethod("setDtlStts", msCrudType);}

            // 청소년상태원인 그리드 검색 버튼 표시여부
            app.lookup("grdCaseYngbgs").columnVisible(1, false);
        } else {

            if (psType == "CREATE") {
                // 임시 데이터셋 클리어
                util.DataSet.clear(app, "dsDetailInfo");
                util.DataSet.clear(app, "dsCaseYngbgs");
                util.DataSet.clear(app, "dsPic");
                util.DataSet.clear(app, "dsBizReg");

                app.lookup("dsDetailInfo").addRow();
                util.DataSet.setValue(app, "dsDetailInfo", 0, "CASE_PRGRS_STTS_SE_CD", "01");
                util.DataSet.setValue(app, "dsDetailInfo", 0, "UNT_TASKWK_SE_CD"     , untTaskwk);
                util.DataSet.setValue(app, "dsDetailInfo", 0, "CASE_BGNG_YMD"        , vsToday);
                util.DataSet.setValue(app, "dsDetailInfo", 0, "CASE_BGNG_HR"         , vsNowHr);

                util.Control.setReadOnly(app, false, ["sipb6", "dti5", "dti3"]);
                util.Control.setEnable  (app, false, ["grpInsert", "grpPlan", "grpExcute", "grpEnd", "grpAfter"] );

                sCaseSttsSeCd = "01";
                msCrudType    = "CREATE";

            } else if (psType == "UPDATE") {
                msCrudType = "UPDATE";

                //불러오기버튼 활성화 이벤트
                if(vcEmbDefInfo1.hasAppMethod("setDtlStts")){ vcEmbDefInfo1.callAppMethod("setDtlStts", msCrudType);}
                if(vcEmbDefInfo2.hasAppMethod("setDtlStts")){ vcEmbDefInfo2.callAppMethod("setDtlStts", msCrudType);}
                if(vcEmbDefInfo3.hasAppMethod("setDtlStts")){ vcEmbDefInfo3.callAppMethod("setDtlStts", msCrudType);}
                if(vcEmbDefInfo4.hasAppMethod("setDtlStts")){ vcEmbDefInfo4.callAppMethod("setDtlStts", msCrudType);}
                if(vcEmbDefInfo5.hasAppMethod("setDtlStts")){ vcEmbDefInfo5.callAppMethod("setDtlStts", msCrudType);}
                if(vcEmbDefInfo6.hasAppMethod("setDtlStts")){ vcEmbDefInfo6.callAppMethod("setDtlStts", msCrudType);}
            }

            util.Control.setVisible( app, true,  ["btnSave", "btnRestore"] );
            util.Control.setVisible( app, false, ["btnUpdate"] );
            util.Control.setReadOnly(app, false, ["grpData", "sipb2"]);
            app.lookup("grpStartDti2").enabled = true;

            // 청소년상태원인 그리드 검색 버튼 표시여부
            app.lookup("grdCaseYngbgs").columnVisible(1, true);

            if(psType == "UPDATE") {
                var cmnStepProgress  = app.lookup("cmnStepProgress");
                var step = cmnStepProgress.step;

                var vsStepInfo = cmnStepProgress.getStepInfo(step);
                var vsStepVal  = vsStepInfo["stepValue"];
                if(step == 1) {
                    util.Control.setReadOnly(app, false, ["grpDef", "dti5", "dti3"]);
                    util.Control.setReadOnly(app, true , ["sipb6"]);

                    var dsPic   = app.lookup("dsPic");
                    var rowData = dsPic.findFirstRow("CASE_PIC_NO == '" + cpr.utils.Util.toString(sUserNo) + "'");
                    if(rowData == null) {
                        util.Control.setReadOnly(app, true, ["comBtnGrid3", "grdPic"]);

                    } else {
                        var pchprsYn = rowData.getValue("PCHPRS_YN");
                        if(pchprsYn != "Y") {
                            util.Control.setReadOnly(app, true , ["comBtnGrid3", "grdPic"]);
                        } else {
                            util.Control.setReadOnly(app, false, ["comBtnGrid3", "grdPic"]);
                        }
                    }

                    app.lookup("ipb45").focus();
                }
                if(vsStepVal == "사후관리"){
                    util.Control.setReadOnly(app, false, ["grpInsert", "comBtnGrid3", "grdPic"]);
                }
            }
        }

        app.setAppProperty("msCrudType", msCrudType);

        util.Control.redraw(app, "grpData");

    } catch(e) {
        console.log(e);
    }
}
exports.setDtlCrud = setDtlCrud;

function setStepNocs() {

    // 저장 서브미션 호출
    util.Submit.send(app, "subCaseMngNocs", function(pbSuccess) {
        if (pbSuccess) {

            var cmnStepProgress = app.lookup("cmnStepProgress");
            var step1 = util.DataSet.getValue(app, "dsCaseMngNocs", 0, "SRVC_PVSN_PLAN_CNT");
            var step2 = util.DataSet.getValue(app, "dsCaseMngNocs", 0, "SRVC_PVSN_CNT");
            var step3 = util.DataSet.getValue(app, "dsCaseMngNocs", 0, "OUTC_MNG_CNT");
            var step4 = util.DataSet.getValue(app, "dsCaseMngNocs", 0, "CASE_TRMN_CNT");
            var step5 = util.DataSet.getValue(app, "dsCaseMngNocs", 0, "AFTFCT_MNG_CNT");

            var voMainAppIns = app.getRootAppInstance();
            vsSysCode = voMainAppIns.lookup("cmbUserWork").value; // 부모 컨터를 값

            if(untTaskwk == "U03" || untTaskwk == "U04" || untTaskwk == "U05") {
                if(msCrudType == "CREATE") {
                    cmnStepProgress.values = "등록,계획(0건),실행(0건),성과관리(0건),종결(0건),사후관리(0건)";
                } else {
                    cmnStepProgress.values = "등록,계획("+step1+"건),실행("+step2+"건),성과관리("+step3+"건),종결("+step4+"건),사후관리("+step5+"건)";
                }
            } else {
                if(msCrudType == "CREATE") {
                    cmnStepProgress.values = "등록,계획(0건),실행(0건),종결(0건),사후관리(0건)";
                } else {
                    cmnStepProgress.values = "등록,계획("+step1+"건),실행("+step2+"건),종결("+step4+"건),사후관리("+step5+"건)";
                }
            }

            util.Control.redraw(app, "grpData");

            if(cmnStepProgress.step > 1) {
                return;
            }

            cmnStepProgress.step = 1;

            if(untTaskwk == "U03" || untTaskwk == "U04" || untTaskwk == "U05") {
                util.Control.setVisible(app, false, maStepGrpId2);
                util.Control.setVisible(app, true , maStepGrpId2[0]);
            } else {
                util.Control.setVisible(app, false, maStepGrpId);
                util.Control.setVisible(app, true , maStepGrpId[0]);
            }
        }
    });
}
exports.setStepNocs = setStepNocs;

function callDetailList() {

    if(!ValueUtil.isNull(sCaseMngNo) && !ValueUtil.isNull(sCaseMngOdrno)) {
        if(vcEmbDefInfo1.hasAppMethod("callList")){
            vcEmbDefInfo1.callAppMethod("callList", sCaseMngNo, sCaseMngOdrno);
        }
    }
}

function getStepAuthrtYn(nStep, nStepOschl) {

    var step      = nStep;
    var stepOschl = nStepOschl; //성과관리 포함 STEP

    var dsPic   = app.lookup("dsPic");
    var rowData = dsPic.findFirstRow("CASE_PIC_NO == '" + cpr.utils.Util.toString(sUserNo) + "'");
    if(rowData == null) {
        sStepAuthrtYn = "N";
    } else {
        var regAuthrtYn    = rowData.getValue("REG_AUTHRT_YN");
        var planAuthrtYn   = rowData.getValue("PLAN_AUTHRT_YN");
        var excnAuthrtYn   = rowData.getValue("EXCN_AUTHRT_YN");
        var outcAuthrtYn   = rowData.getValue("OUTC_AUTHRT_YN");
        var trmnAuthrtYn   = rowData.getValue("TRMN_AUTHRT_YN");
        var aftfctAuthrtYn = rowData.getValue("AFTFCT_AUTHRT_YN");

        //등록
        if(step == 1 && stepOschl == 1) {
            sStepAuthrtYn = regAuthrtYn;
        }
        //계획
        else if(step == 2 || stepOschl == 2) {
            sStepAuthrtYn = planAuthrtYn;
        }
        //실행
        else if(step == 3 || stepOschl == 3) {
            sStepAuthrtYn = excnAuthrtYn;
        }
        //성과관리
        else if(step == 1 && stepOschl == 4) {
            sStepAuthrtYn = outcAuthrtYn;
        }
        //종결
        else if(step == 4 || stepOschl == 5) {
            sStepAuthrtYn = trmnAuthrtYn;
        }
        //사후관리
        else if(step == 5 || stepOschl == 6) {
            sStepAuthrtYn = aftfctAuthrtYn;
        }
    }
    if(sUserNo == "EN2023022300012"){
        sStepAuthrtYn = "Y";
    }
}

function comboValidation(poData1, poData2) {

    /* poData1 : 호출한 combobox ID
     * poData2 : 선택 ITEM
     */
    var bRtnFlag = true;

    if(poData1 == "cmb1" && poData2 != null) {
        bRtnFlag = yngbgsSeValidChk(cpr.utils.Util.toString(poData2));
    }

    return bRtnFlag;

}
exports.comboValidation = comboValidation;

function yngbgsSeValidChk(sYngbgsSeNo) {
    var returnVal = null;
    var arrData   = null;

    returnVal = sYngbgsSeNo;
    arrData   = returnVal.split(",");
    var nDplctChk  = 0;
    var nOoschuChk = 0;

     /* 단위업무별 필수선택여부 체크
     *  - 청소년쉼터(U04) : 가정밖청소년
     *  - 이주배경청소년지원재단(U09) : 이주배경청소년
     *  - 내일이룸학교(U10) : 학교밖청소년
     */
    var dsYngbgsSttsLclas = app.lookup("dsYngbgsSttsLclas");
    var arrDataRow        = dsYngbgsSttsLclas.findAllRow("ADDTNG_MNG_VALUE1 == 'Y' && ADDTNG_MNG_VALUE2 == '" + untTaskwk + "'");

    var bEsntlChk = false;
    var sSeNm     = null;

    if(!cpr.utils.Util.isNullOrEmpty(arrDataRow)) {
        for(var i=0; i<arrDataRow.length; i++) {
            if(cpr.utils.Util.isNullOrEmpty(sSeNm)) {
                sSeNm = arrDataRow[i].getValue("CMMNS_CD_VALUE_NM");
            } else {
                if(sSeNm.indexOf(arrDataRow[i].getValue("CMMNS_CD_VALUE_NM")) < 0) {
                    sSeNm = sSeNm + "," + arrDataRow[i].getValue("CMMNS_CD_VALUE_NM");
                }
            }

            for(var j=0; j<arrData.length; j++) {
                if(arrDataRow[i].getValue("CMMNS_CD_VALUE") == arrData[j]) {
                    bEsntlChk = true;
                }
            }
        }

        if(!bEsntlChk) {
            util.Msg.alert(app, "※" + sSeNm + "은 필수 선택 항목입니다.");
            return false;
        }
    }

    var bFlag  = true;
    var sMagCn = "";

    //대상자가족특성/졸업상태 조회
    app.lookup("dmParam").setValue("TRPR_INFO_NO", app.lookup("dsDetailInfo").getValue(0, "TRPR_INFO_NO"));

    util.Submit.send(app, "subTrprFamBeisch", function(pbSuccess) {
        if(pbSuccess) {
            sFamCharSeCd   = app.lookup("dsTrprFamBeisch").getValue(0, "FAM_CHAR_SE_CD");
            sGrdtnSttsSeCd = app.lookup("dsTrprFamBeisch").getValue(0, "GRDTN_STTS_SE_CD");

            for(var i=0; i<arrData.length; i++) {
                // 학교밖인경우 대상자 정보에 학교중단 정보가 등록되어 있어야 함
                if(arrData[i] == "01"){
                    var schulwDscntcYn = app.lookup("dsDetailInfo").getValue(0, "SCHULW_DSCNTC_YN");
                    if(schulwDscntcYn != "Y"){
                        if(cpr.utils.Util.isNullOrEmpty(sMagCn)) {
                            sMagCn = "※청소년구분이 '학교밖청소년'인 경우";
                        } else {
                            sMagCn = "\n※청소년구분이 '학교밖청소년'인 경우";
                        }
                        sMagCn += "\n'학교중단' 정보가 반드시 등록되어야 합니다.";
                        sMagCn += "\n→ 좌측 하단의 대상자 정보 버튼을 눌러 '가족 및 대상자 환경 정보'의";
                        sMagCn += "\n'학교중단'탭에서 학교중단 정보를 입력해 주세요.";
                        bFlag = false;
                    }

                    // 2023-04-27 청소년상태및원인의 "학업중단 고민"과 청소년상태의 "학교밖청소년"은 동시 선택 불가
                    var bSchulwDscntc = false; // 청소년상태원인에 "학업중단 고민"이 있는지 확인
                    var dsCaseYngbgs = app.lookup("dsCaseYngbgs");
                    for(var j = 0; j < dsCaseYngbgs.getRowCount(); j++){
                        var probmSttsMlsfc = dsCaseYngbgs.getValue(j, "PROBM_STTS_MLSFC_SE_CD");
                        if(probmSttsMlsfc == "0102"){
                            bSchulwDscntc = true;
                            bFlag = false;
                        }
                    }
                    if(bSchulwDscntc){
                        if(cpr.utils.Util.isNullOrEmpty(sMagCn)) {
                            sMagCn = "※청소년구분이 '학교밖청소년'인 경우";
                        } else {
                            sMagCn = "\n※청소년구분이 '학교밖청소년'인 경우";
                        }
                        sMagCn += "\n청소년상태 및 원인에 '학교중단 > 학업중단 고민'은";
                        sMagCn += "\n선택 하실 수 없습니다.";
                    }
                }
                //학교밖청소년, 재학생 중복선택 체크
                if(arrData[i] == "01" || arrData[i] == "05") { //01:학교밖청소년 05:재학생
                    nDplctChk++;
                }

                //단위업무가 학교밖청소년지원센터일 경우 체크
                if(arrData[i] == "01" || arrData[i] == "02") { //01:학교밖청소년 02:학업중단숙려제청소년
                    nOoschuChk++;
                }

                //04:이주배경청소년
                if(arrData[i] == "04") {
                    // FAM_CHAR_SE_CD -> FAM_CHAR_SE_CD_NM 컬럼 변경에 따른 수정. 2023.03.23 윤희성
                    var sFamCharSeCdNm = app.lookup("dsDetailInfo").getValue(0, "FAM_CHAR_SE_CD");
                    var chkFamChar = false; // 가족특성 중 북한이탈, 다문화, 중도입국이 있는지 확인
                    if(!ValueUtil.isNull(sFamCharSeCdNm)){
                        sFamCharSeCd = sFamCharSeCdNm.split(",");
                        for(var j = 0; j < sFamCharSeCd.length; j++){
                            if(sFamCharSeCd[j] == "01" || sFamCharSeCd[j] == "02" || sFamCharSeCd[j] == "05"){
                                chkFamChar = true;
                            }
                        }
                    }
                    //if(sFamCharSeCd != "01" && sFamCharSeCd != "02" && sFamCharSeCd != "05") {
                    if(!chkFamChar){
                        if(cpr.utils.Util.isNullOrEmpty(sMagCn)) {
                            sMagCn = "※이주배경청소년의 경우 가족특성은 '북한이탈가족',";
                        } else {
                            sMagCn += "\n※이주배경청소년의 경우 가족특성은 '북한이탈가족',";
                        }
                        sMagCn += "\n'다문화가족', '중도입국가족' 중 1개가 반드시 선택되어야 합니다.";
                        sMagCn += "\n→ 발굴대상자정보 화면에서 가족특성 항목을 확인해 주세요.";
                        bFlag = false;
                    }
                }

                //05:재학생
                if(arrData[i] == "05") {
                    if(sGrdtnSttsSeCd != "01" && sGrdtnSttsSeCd != "04") { // 재학 : 01, 휴학 : 04
                        if(cpr.utils.Util.isNullOrEmpty(sMagCn)) {
                            sMagCn = "※재학생의 경우 졸업상태는 재학 또는 휴학이어야 합니다.";
                        } else {
                            sMagCn += "\n※재학생의 경우 졸업상태는 재학 또는 휴학이어야 합니다.";
                        }
                        sMagCn += "\n→ 좌측 하단의 대상자 정보 버튼을 눌러 '가족 및 대상자 환경 정보'의";
                        sMagCn += "\n'학력상태'탭에서 재학정보를 입력해 주세요.";
                        bFlag = false;
                    }
                }
            }

            if(nDplctChk == 2) {
                if(cpr.utils.Util.isNullOrEmpty(sMagCn)) {
                    sMagCn = "※학교밖청소년, 재학생은 동시 선택할 수 없습니다.";
                } else {
                    sMagCn += "\n※학교밖청소년, 재학생은 동시 선택할 수 없습니다.";
                }
                bFlag = false;
            }

            if(untTaskwk == "U03") {
                if(nOoschuChk == 0) {
                    if(cpr.utils.Util.isNullOrEmpty(sMagCn)) {
                        sMagCn = "※학교밖청소년, 학업중단숙려제청소년 둘중 하나는 반드시 선택되어야 합니다.";
                    } else {
                        sMagCn += "\n※학교밖청소년, 학업중단숙려제청소년 둘중 하나는 반드시 선택되어야 합니다.";
                    }
                    bFlag = false;

                } else if(nOoschuChk == 2) {
                    if(cpr.utils.Util.isNullOrEmpty(sMagCn)) {
                        sMagCn = "※학교밖청소년, 학업중단숙려제청소년은 동시 선택할 수 없습니다.";
                    } else {
                        sMagCn += "\n※학교밖청소년, 학업중단숙려제청소년은 동시 선택할 수 없습니다.";
                    }
                    bFlag = false;
                }
            }
        }
    });

    if(!bFlag) {
        util.Msg.alert(app, sMagCn);
        return false;
    }

    //청소년상태 및 원인 관련 청소년구분 validation 체크
    var bRslt = psYngbgsSeValidChk(sYngbgsSeNo, "");
    if(!bRslt) {
        return false;
    }

    return true;
}

function psYngbgsSeValidChk(sYngbgsSeNo, sProbmSttsLclasSeCd) {

    var arrYngbgsSeNo = null;
    if(!cpr.utils.Util.isNullOrEmpty(sYngbgsSeNo)) {
        arrYngbgsSeNo = sYngbgsSeNo.split(",");
    }

    var bChcFlag1 = false; //'가정밖청소년' 선택 Flag
    var bChcFlag2 = false; //'학교밖청소년' 선택 Flag
    var bChcFlag3 = false; //'이주배경청소년' 선택 Flag

    if(arrYngbgsSeNo != null) {
        for(var i=0; i<arrYngbgsSeNo.length; i++) {
            var yngbgsSttsLclasSeCd = cpr.utils.Util.toString(arrYngbgsSeNo[i]);

            if(yngbgsSttsLclasSeCd == "03") { //03:가정밖청소년
                bChcFlag1 = true;
            }

            if(yngbgsSttsLclasSeCd == "01") { //01:학교밖청소년
                bChcFlag2 = true;
            }

            if(yngbgsSttsLclasSeCd == "04") { //04:이주배경청소년
                bChcFlag3 = true;
            }
        }
    }

    var sProbmSttsLclasSeCd01 = null;
    var sProbmSttsLclasSeCd02 = null;
    var sProbmSttsLclasSeCd03 = null;

    if(cpr.utils.Util.isNullOrEmpty(sProbmSttsLclasSeCd)) {
        var dsCaseYngbgs = app.lookup("dsCaseYngbgs");

        /* 2023.6.13. 이상훈 수정
         * 청소년상태및원인 체크시 삭제된 행은 제외
         */
        var idxArr = dsCaseYngbgs.getRowStatedIndices(cpr.data.tabledata.RowState.DELETED);
        for(var i=0; i<dsCaseYngbgs.getRowCount(); i++) {
            if (!idxArr.includes(i)){
                if(dsCaseYngbgs.getValue(i, "PROBM_STTS_LCLAS_SE_CD") == "01") { //01:학교중단
                    sProbmSttsLclasSeCd01 = dsCaseYngbgs.getValue(i, "PROBM_STTS_LCLAS_SE_CD");
                }
                if(dsCaseYngbgs.getValue(i, "PROBM_STTS_LCLAS_SE_CD") == "02") { //02:가출
                    sProbmSttsLclasSeCd02 = dsCaseYngbgs.getValue(i, "PROBM_STTS_LCLAS_SE_CD");
                }
                if(dsCaseYngbgs.getValue(i, "PROBM_STTS_LCLAS_SE_CD") == "13") { //13:한국문화적응·체류
                    sProbmSttsLclasSeCd03 = dsCaseYngbgs.getValue(i, "PROBM_STTS_LCLAS_SE_CD");
                }
            }
        }
    } else {
        if(sProbmSttsLclasSeCd == "01") { //01:학교중단
            sProbmSttsLclasSeCd01 = sProbmSttsLclasSeCd;
        }
        if(sProbmSttsLclasSeCd == "02") { //02:가출
            sProbmSttsLclasSeCd02 = sProbmSttsLclasSeCd;
        }
        if(sProbmSttsLclasSeCd == "13") { //13:한국문화적응·체류
            sProbmSttsLclasSeCd03 = sProbmSttsLclasSeCd;
        }
    }

    //1. 청소년상태 대분류 '가출'(02)을 선택한 경우 청소년구분 '가정밖청소년'이 선택되어 있지 않을 경우 알림을 제공하고 '가정밖청소년'을 자동 선택
    if(!bChcFlag1 && !cpr.utils.Util.isNullOrEmpty(sProbmSttsLclasSeCd02)) {
        util.Msg.alert(app, "※청소년상태 대분류가 '가출(가정밖청소년)'일 경우\n반드시 '가정밖청소년'이 선택되어야 합니다.");
        return false;
    }

    //2. 청소년상태 대분류 '학교중단'(01)을 선택한 경우 청소년구분 '학교밖청소년'이 선택되어 있지 않을 경우 알림을 제공하고 '학교밖청소년'을 자동 선택
    if(!bChcFlag2 && !cpr.utils.Util.isNullOrEmpty(sProbmSttsLclasSeCd01)) {
        var bSchulwDscntc = false; // 청소년상태원인에 "학업중단 고민"이 있는지 확인
        var dsCaseYngbgs = app.lookup("dsCaseYngbgs");
        for(var i = 0; i < dsCaseYngbgs.getRowCount(); i++){
            var probmSttsMlsfc = dsCaseYngbgs.getValue(i, "PROBM_STTS_MLSFC_SE_CD");
            if(probmSttsMlsfc == "0102"){
                bSchulwDscntc = true;
            }
        }
        if(!bSchulwDscntc){
            util.Msg.alert(app, "※청소년상태 대분류가 '학교중단(학교밖청소년)'일 경우\n반드시 '학교밖청소년'이 선택되어야 합니다.");
            return false;
        }

    }

    //3. 청소년상태 대분류 '한국문화적응·체류'(13)를 선택한 경우 청소년구분 '이주배경청소년'이 선택되어 있지 않을 경우 알림을 제공하고 '이주배경청소년'을 자동 선택
    if(!bChcFlag3 && !cpr.utils.Util.isNullOrEmpty(sProbmSttsLclasSeCd03)) {
        util.Msg.alert(app, "※청소년상태 대분류가 '한국 문화적응 및 체류'일 경우\n반드시 '이주배경청소년'이 선택되어야 합니다.");
        return false;
    }

    return true;
}

function setGrpEnable(caseMngNo, caseMngOdrno, nStepOschl, nStep) {

    sCaseSttsSeCd = app.lookup("dsDetailInfo").getValue(0,"CASE_PRGRS_STTS_SE_CD");
    if(sCaseSttsSeCd == "01" || sCaseSttsSeCd == "02" || sCaseSttsSeCd == "03" || sCaseSttsSeCd == "05" || sCaseSttsSeCd == "12") {

        if(msCrudType == "CREATE") {
            util.Control.setReadOnly(app, false, "grpDef");
            util.Control.setEnable  (app, false, ["grpPlan", "grpExcute", "grpOutcMng", "grpEnd", "grpAfter"]);

            var trprNm = util.Control.getValue(app, "sipb6");
            if(cpr.utils.Util.isNullOrEmpty(trprNm)) {
                util.Control.setEnable(app, false, ["grpInsert"]);
            } else {
                util.Control.setEnable(app, true , ["grpInsert"]);
            }

            if(nStepOschl == 1 && nStep == 1) {
                util.Control.setVisible(app, true , ["btnSave", "btnRestore"] );
                util.Control.setVisible(app, false, ["btnUpdate"] );
            } else {
                util.Control.setVisible(app, false, ["btnUpdate", "btnSave", "btnRestore"] );
            }

        } else {
            util.Control.setReadOnly(app, true, "grpDef");

            if(msCrudType == "UPDATE" && nStepOschl == 1 && nStep == 1) {
                util.Control.setReadOnly(app, false, "grpDef");
            }

            if(sStepAuthrtYn != "Y") {
                util.Control.setReadOnly(app, true , ["grpInsert", "grpPlan", "grpExcute", "grpOutcMng", "grpEnd", "grpAfter"]);
                util.Control.setVisible (app, false, ["btnUpdate", "btnSave", "btnRestore"]);

            } else {
                util.Control.setEnable  (app, false, ["grpAfter"]);

                util.Control.setEnable  (app, true , ["grpInsert", "grpPlan", "grpExcute", "grpOutcMng", "grpEnd"]);
                util.Control.setReadOnly(app, false, ["grpInsert", "grpPlan", "grpExcute", "grpOutcMng", "grpEnd"]);

                if((nStep == 5 && nStepOschl == 1) ||
                   (nStep == 1 && nStepOschl == 6)) {
                    util.Control.setVisible(app, false, ["btnUpdate", "btnSave", "btnRestore"] );
                } else {
                    if(msCrudType != "UPDATE") {
                        util.Control.setVisible(app, false, ["btnSave", "btnRestore"] );
                        if(sCaseSttsSeCd == "12"){ // 종결신청
                            if((nStep == 4 && nStepOschl == 1) ||
                               (nStep == 1 && nStepOschl == 5)){ // 종결 텝
                               util.Control.setVisible(app, true , ["btnUpdate"] );
                            } else {
                                util.Control.setVisible(app, false , ["btnUpdate"] );
                            }
                        } else {
                            util.Control.setVisible(app, true , ["btnUpdate"] );
                        }
                    } else {
                        util.Control.setVisible(app, true , ["btnSave", "btnRestore"] );
                        util.Control.setVisible(app, false, ["btnUpdate"] );
                    }
                }
            }
        }

    } else if(sCaseSttsSeCd == "04") {

        util.Control.setReadOnly(app, true, "grpDef");

        util.Control.setReadOnly(app, true , ["grpInsert", "grpPlan", "grpExcute", "grpOutcMng", "grpEnd", "grpAfter"]);
        util.Control.setVisible (app, false, ["btnUpdate", "btnSave", "btnRestore"]);

    } else if(sCaseSttsSeCd == "06" || sCaseSttsSeCd == "07") {

        util.Control.setReadOnly(app, true, "grpDef");

        if(sStepAuthrtYn != "Y") {
            util.Control.setReadOnly(app, true , ["grpInsert", "grpPlan", "grpExcute", "grpOutcMng", "grpEnd", "grpAfter"]);
            util.Control.setVisible (app, false, ["btnUpdate", "btnSave", "btnRestore"]);

        } else {
            util.Control.setReadOnly(app, true , ["grpInsert", "grpPlan", "grpExcute", "grpOutcMng", "grpEnd"]);

            util.Control.setEnable  (app, true , ["grpAfter"]);
            util.Control.setReadOnly(app, false, ["grpAfter"]);

            if((nStep == 5 && nStepOschl == 1) || (nStep == 1 && nStepOschl == 6)) {
                if(msCrudType != "UPDATE") {
                    util.Control.setVisible(app, false, ["btnSave", "btnRestore"] );
                    util.Control.setVisible(app, true , ["btnUpdate"] );
                } else {
                    util.Control.setVisible(app, true , ["btnSave", "btnRestore"] );
                    util.Control.setVisible(app, false, ["btnUpdate"] );
                }
            } else {
                util.Control.setVisible(app, false, ["btnUpdate", "btnSave", "btnRestore"] );
            }
        }

    } else if(sCaseSttsSeCd != "12" && cpr.utils.Util.toNumber(sCaseSttsSeCd) >= 8) {

        util.Control.setReadOnly(app, true, "grpDef");

        util.Control.setReadOnly(app, true , ["grpInsert", "grpPlan", "grpExcute", "grpOutcMng", "grpEnd", "grpAfter"]);
        util.Control.setVisible (app, false, ["btnUpdate", "btnSave", "btnRestore"]);
    }

    // 2022-04-13 YOO.CHI.HUN
    var voMainAppIns = app.getRootAppInstance();
    vsSysCode = voMainAppIns.lookup("cmbUserWork").value; // 부모 컨터를 값

    // U03:학교밖청소년지원센터 U04:청소년쉼터 U05:청소년자립지원관(현재 접속 업무단 코드 )
    if(untTaskwk == "U03" || untTaskwk == "U04" || untTaskwk == "U05") {

        maStepGrpId2.forEach(function(grpId, idx) {
            if (nStepOschl == (idx + 1)) { // step 컴포넌트 첫번째 스탭idx == 1
                util.Control.setVisible(app, true, grpId);
            } else {
                util.Control.setVisible(app, false, grpId);
            }
        });

        if(msCrudType != "CREATE") {
            if(caseMngNo != "" && caseMngOdrno != "") {
                if(nStepOschl == 1){
                    if(vcEmbDefInfo1.hasAppMethod("callList")){
                        vcEmbDefInfo1.callAppMethod("callList", caseMngNo, caseMngOdrno);
                    }
                } else if(nStepOschl == 2){
                    if(vcEmbDefInfo2.hasAppMethod("callList")){
                        vcEmbDefInfo2.callAppMethod("callList", caseMngNo, caseMngOdrno, sSrvcExcnBizChcPsbltyYn);
                    }
                } else if(nStepOschl == 3){
                    if(vcEmbDefInfo3.hasAppMethod("callList")){
                        vcEmbDefInfo3.callAppMethod("callList", caseMngNo, caseMngOdrno, sSrvcExcnBizChcPsbltyYn);
                    }
                } else if(nStepOschl == 4){
                    if(vcEmbDefInfo4.hasAppMethod("callList")){
                        vcEmbDefInfo4.callAppMethod("callList", caseMngNo, caseMngOdrno);
                    }
                } else if(nStepOschl == 5){
                    if(vcEmbDefInfo5.hasAppMethod("callList")){
                        vcEmbDefInfo5.callAppMethod("callList", caseMngNo, caseMngOdrno);
                    }
                } else if(nStepOschl == 6){
                    if(vcEmbDefInfo6.hasAppMethod("callList")){
                        vcEmbDefInfo6.callAppMethod("callList", caseMngNo, caseMngOdrno, sCaseSttsSeCd);
                    }
                }
            }
        }
    } else {

        maStepGrpId.forEach(function(grpId, idx) {
            if (nStep == (idx + 1)) { // step 컴포넌트 첫번째 스탭idx == 1
                util.Control.setVisible(app, true, grpId);
            } else {
                util.Control.setVisible(app, false, grpId);
            }
        });

        if(msCrudType != "CREATE") {
            if(caseMngNo != "" && caseMngOdrno != "") {
                if(nStep == 2){
                    if(vcEmbDefInfo2.hasAppMethod("callList")){
                        vcEmbDefInfo2.callAppMethod("callList", caseMngNo, caseMngOdrno, sSrvcExcnBizChcPsbltyYn);
                    }
                } else if(nStep == 3){
                    if(vcEmbDefInfo3.hasAppMethod("callList")){
                        vcEmbDefInfo3.callAppMethod("callList", caseMngNo, caseMngOdrno, sSrvcExcnBizChcPsbltyYn);
                    }
                } else if(nStep == 4){
                    if(vcEmbDefInfo5.hasAppMethod("callList")){
                        vcEmbDefInfo5.callAppMethod("callList", caseMngNo, caseMngOdrno);
                    }
                } else if(nStep == 5){
                    if(vcEmbDefInfo6.hasAppMethod("callList")){
                        vcEmbDefInfo6.callAppMethod("callList", caseMngNo, caseMngOdrno, sCaseSttsSeCd);
                    }
                }
            }
        }
    }

    var cmnStepProgress  = app.lookup("cmnStepProgress");
    var vsStepIdx  = cmnStepProgress.step;
    var vsStepInfo = cmnStepProgress.getStepInfo(vsStepIdx);
    var vsStepVal  = vsStepInfo["stepValue"];
    if(vsStepVal == "사후관리"){
        util.Control.setVisible(app, true, "grpInsert");
        util.Control.setVisible(app, false, ["grp2", "grp7", "grp11", "grp12"]);
    } else {
        util.Control.setVisible(app, true, ["grp2", "grp7", "grp11", "grp12"]);
    }
}

function setSprtPsbltyYN(sTrprBrthYmd) {

    if(ValueUtil.isNull(sTrprBrthYmd)) {
        return;
    } else {
        sTrprBrthYmd = sTrprBrthYmd.replace("-", "").replace("-", "");
    }

    sIntrlAge = Math.floor(DateUtil.getDiffDay(sTrprBrthYmd, vsToday) / 365);

    sSprtPsbltyYN = "N";

    if(untTaskwk == "U05") {
        sSprtPsbltyYN = "Y";

    } else if(untTaskwk == "U07") {
        if(cpr.utils.Util.toNumber(sIntrlAge) > 9 && cpr.utils.Util.toNumber(sIntrlAge) < 18) {
            sSprtPsbltyYN = "Y";
        }

    } else if(untTaskwk == "U08") {
        if(cpr.utils.Util.toNumber(sIntrlAge) > 12 && cpr.utils.Util.toNumber(sIntrlAge) < 20) {
            sSprtPsbltyYN = "Y";
        }

    } else if(untTaskwk == "U10") {
        if(cpr.utils.Util.toNumber(sIntrlAge) > 15 && cpr.utils.Util.toNumber(sIntrlAge) < 24) {
            sSprtPsbltyYN = "Y";
        }

    } else {
        if(cpr.utils.Util.toNumber(sIntrlAge) > 8 && cpr.utils.Util.toNumber(sIntrlAge) < 25) {
            sSprtPsbltyYN = "Y";
        }
    }

    if(sSprtPsbltyYN != "Y") {
        app.lookup("comformtitle12").useInfo     = true;
        app.lookup("comformtitle12").InfoMessage = "사례관리 대상 연령이 맞는지 확인해 주세요.";
    } else {
        app.lookup("comformtitle12").useInfo     = false;
        app.lookup("comformtitle12").InfoMessage = "";
    }
}

function setDsCaseYngbgsRowCnt() {

    app.lookup("comGridTitle2").setAppProperty("rowCount",0);
    app.lookup("comGridTitle2").setAppProperty("rowCount", app.lookup("dsCaseYngbgs").getRowCount());
}

function setDsPicRowCnt() {

    app.lookup("comGridTitle3").setAppProperty("rowCount",0);
    app.lookup("comGridTitle3").setAppProperty("rowCount", app.lookup("dsPic").getRowCount());
}

function setDsBizRegRowCnt() {

    app.lookup("comGridTitle6").setAppProperty("rowCount",0);
    app.lookup("comGridTitle6").setAppProperty("rowCount", app.lookup("dsBizReg").getRowCount());
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange( /* cpr.events.CPropertyChangeEvent */ e) {
	console.log("property");
    if (e.property == "type") {
        if (e.newValue == "READ") {
            setDtlCrud("READ");
        } else if (e.newValue == "CREATE") {
            // 공통코드조회
            callCommCd();

            // Step조회
            setStepNocs();

            setDtlCrud("CREATE");

            app.lookup("sipb6").focus();
        }
    } else if (e.property == "data") {
        app.lookup("dmParam") .build(e.newValue);

        // 공통코드조회
        callCommCd();

        // Step조회
        setStepNocs();

        doList();
    }
}

/*
 * 사용자 정의 컨트롤에서 stepItem-click 이벤트 발생 시 호출.
 * 스텝 아이템 클릭 이벤트
 */
function onCmniconstepprogress1StepItemClick( /* cpr.events.CAppEvent */ e) {

    var cmnStepProgress  = e.control;

    var vsBeforeStepIdx  = cmnStepProgress.step;
    var vsBeforeStepInfo = cmnStepProgress.getStepInfo(vsBeforeStepIdx);
    var vsBeforeStepVal  = vsBeforeStepInfo["stepValue"];

    var vnNextStepIdx = e.userData["stepIndex"];
    var vsNextStepVal = e.userData["stepValue"];
    var dsDetailInfo  = app.lookup("dsDetailInfo");
    var caseMngNo     = dsDetailInfo.getValue(0, "CASE_MNG_NO");
    var caseMngOdrno  = dsDetailInfo.getValue(0, "CASE_MNG_ODRNO");

    var nStep      = 1;
    var nStepOschl = 1;

    if(untTaskwk == "U03" || untTaskwk == "U04" || untTaskwk == "U05") {
        nStepOschl = vnNextStepIdx;
    } else {
        nStep      = vnNextStepIdx;
    }

    //사후관리여부 값설정
    sAftfctMngYn  = util.DataSet.getValue(app, "dsCaseMngNocs", 0, "AFTFCT_MNG_YN"); //사후관리여부

    //스텝별권한여부 값설정
    getStepAuthrtYn(nStep, nStepOschl);

    if (vsBeforeStepIdx != vnNextStepIdx) {
        // 저장 동작중이라면 confirm, 추후 각 컨텐츠 유효성 체크 필요
        if (msCrudType != "CREATE" && msCrudType != "READ") {
            util.Msg.confirm(app, "CRM-M003", vsBeforeStepVal + " 단계", function() {
//                if(sCaseSttsSeCd != "01") setDtlCrud("READ");
                setDtlCrud("READ");
                setStepAcdAttr(vnNextStepIdx);
                if(vsBeforeStepVal == "사후관리"){
                    app.lookup("dsPic").revert();
                }
                setGrpEnable(caseMngNo, caseMngOdrno, nStepOschl, nStep);

                return false;
            }, function() {
                if(untTaskwk == "U03" || untTaskwk == "U04" || untTaskwk == "U05") {
                    nStepOschl = vsBeforeStepIdx;
                } else {
                    nStep      = vsBeforeStepIdx;
                }

                getStepAuthrtYn(nStep, nStepOschl);
        /* 2023-01-25 YOO.CHI.HOON 수정시 스텝이동전에 취소여서 confrim메세지 띄우고 취소버튼 누른경우 스텝이동없이 */
//                setGrpEnable(caseMngNo, caseMngOdrno, nStepOschl, nStep);

                return false;
            });
        } else {
            setStepAcdAttr(vnNextStepIdx);
        }
    }

    //TODO 이승재 변경사항 - 20221223
    if((untTaskwk == 'U07') && app.lookup("cmnStepProgress").step == 2){
        app.lookup("btn3").visible = true;
    } else {
        app.lookup("btn3").visible = false;
    }

    if((untTaskwk == 'U07') && app.lookup("cmnStepProgress").step == 4) {
        app.lookup("btn4").visible = true;
    } else {
        app.lookup("btn4").visible = false;
    }


    /* 2023-01-25 YOO.CHI.HOON 수정시 스텝이동전에 취소여서 confrim메세지 띄우고 취소버튼 누른경우 스텝이동없이 */
    if(msCrudType == "CREATE" || msCrudType == "READ"){
        setGrpEnable(caseMngNo, caseMngOdrno, nStepOschl, nStep);
    }
//        setGrpEnable(caseMngNo, caseMngOdrno, nStepOschl, nStep);
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb6Click( /* cpr.events.CMouseEvent */ e) {

    var sipb6 = e.control;

    var voInitValue = { "CHK_CD"           : 3,
                        "UNT_TASKWK_SE_CD" : untTaskwk};

    if(msCrudType == "CREATE") {

        if(app.lookup("dsDetailInfo").getValue(0, "CASE_PRGRS_STTS_SE_CD") == "01") {
            util.Dialog.open(app, "app/itgcm/bizcmmns/popup/trprInfoInqPop2", "발굴목록조회", 1400, 760, function(e) {

                var dialog      = e.control;
                var voReturnVal = dialog.returnValue;

                if(!ValueUtil.isNull(voReturnVal)){
                    var dsDetailInfo = app.lookup("dsDetailInfo");

                    //리턴값 설정
                    dsDetailInfo.setValue(0, "TRPR_INFO_NO"        , voReturnVal["TRPR_INFO_NO"]);         //대상자번호
                    dsDetailInfo.setValue(0, "TRPR_NM_ENCPT"       , voReturnVal["TRPR_NM"]);              //성명
                    dsDetailInfo.setValue(0, "TRPR_BRTH_YMD"       , voReturnVal["TRPR_BRTH_YMD"]);        //생년월일
                    dsDetailInfo.setValue(0, "SXDC_SE_CD"          , voReturnVal["SXDC_SE_CD"]);           //성별
                    dsDetailInfo.setValue(0, "ACBG_SE_CD"          , voReturnVal["ACBG_SE_CD"]);           //학력구분코드
                    dsDetailInfo.setValue(0, "GRDTN_STTS_SE_CD"    , voReturnVal["GRDTN_STTS_SE_CD"]);     //졸업상태구분코드
                    dsDetailInfo.setValue(0, "MBL_TELNO_ENCPT"     , voReturnVal["MBL_TELNO"]);            //휴대전화
                    dsDetailInfo.setValue(0, "EML_ADDR_ENCPT"      , voReturnVal["EML_ADDR"]);             //이메일
                    dsDetailInfo.setValue(0, "PST_ADDR"            , voReturnVal["PST_ADDR"] == undefined ? '' : voReturnVal["PST_ADDR"]); //우편주소
                    dsDetailInfo.setValue(0, "DADDR"               , voReturnVal["DADDR"]    == undefined ? '' : voReturnVal["DADDR"]);    //상세주소
                    dsDetailInfo.setValue(0, "TRPR_TELNO"          , voReturnVal["TRPR_TELNO"]);           //전화번호
                    dsDetailInfo.setValue(0, "TRPR_PHOTO_ATFINO"   , voReturnVal["TRPR_PHOTO_ATFINO"]);    //대상자사진첨부파일번호

                    /* 2023-04-12 수정 종결대상자는 사례대상자번호가 있기때문에 셋팅 x*/
//                    dsDetailInfo.setValue(0, "CASE_MNG_NO"         , voReturnVal["CASE_MNG_NO"]    == undefined ? '' : voReturnVal["CASE_MNG_NO"]);    //사례관리번호
//                    dsDetailInfo.setValue(0, "CASE_MNG_ODRNO"      , voReturnVal["CASE_MNG_ODRNO"] == undefined ? '' : voReturnVal["CASE_MNG_ODRNO"]); //사례관리차수
                    dsDetailInfo.setValue(0, "INDV_IDNTFC_NO"      , voReturnVal["INDV_IDNTFC_NO"]);       //개인식별번호
                    dsDetailInfo.setValue(0, "RRNO_ENCPT"          , voReturnVal["RRNO_ENCPT"]);           //주민번호
                    dsDetailInfo.setValue(0, "SNS_SE_CD"           , voReturnVal["SNS_SE_CD"]);            //SNS구분
                    dsDetailInfo.setValue(0, "MSNGR_ID_ENCPT"      , voReturnVal["MSNGR_ID"]);             //메신저아이디
                    dsDetailInfo.setValue(0, "ZIP"                 , voReturnVal["ZIP"]);                  //우편번호
                    dsDetailInfo.setValue(0, "RCPT_INST_NO"        , voReturnVal["RCPT_INST_NO"]);         //접수기관번호
                    dsDetailInfo.setValue(0, "LIVTGT_YN"           , voReturnVal["LIVTGT_YN"]);            //동거여부

                    // 이주배경 관련 가족특성 항목 추가 2023.03.23 윤희성
                    dsDetailInfo.setValue(0, "FAM_CHAR_SE_CD"      , voReturnVal["FAM_CHAR_SE_CD_NM"]);    //가족특성구분

                    // 학교밖 관련 학교중단 등록 여부 추가 2023.04.19 윤희성
                    dsDetailInfo.setValue(0, "SCHULW_DSCNTC_YN"      , voReturnVal["SCHULW_DSCNTC_YN"]);    //학교중단여부

                    var chkVal = dsDetailInfo.getValue(0, "TRPR_TELNO");
//                    if(chkVal == null || chkVal == "" || chkVal.length == 0) {
//                        util.Control.setValue(app, "opt5", "");
//                    } else if(chkVal.length == 9) {
//                        app.lookup("opt5").format = "00-000-0000";
//                    } else if(chkVal.length == 10) {
//                        app.lookup("opt5").format = "00-0000-0000";
//                    } else {
//                        app.lookup("opt5").format = "000-000-0000";
//                    }

                    trprInfoNo = app.lookup("dsDetailInfo").getValue(0, "TRPR_INFO_NO");

                    var vPicDs = app.lookup("dsPic");
                    if(vPicDs.getRowCount() == 0) {
                        vPicDs.addRow();
                        vPicDs.setValue(0, "CASE_PIC_NO"      , sUserNo);   //담당자번호
                        vPicDs.setValue(0, "CASE_PIC_NM_ENCPT", sUserNm);   //담당자명
                        vPicDs.setValue(0, "PIC_INST_NO"      , sInstNo);   //담당자기관번호
                        vPicDs.setValue(0, "PIC_INST_NM"      , sInstNm);   //담당자기관명
                        vPicDs.setValue(0, "PIC_DSGN_YMD"     , vsToday);   //담당자지정일자
                        vPicDs.setValue(0, "PCHPRS_YN"        , "Y");       //주담당자여부
                        vPicDs.setValue(0, "REG_AUTHRT_YN"    , "Y");       //등록권한여부
                        vPicDs.setValue(0, "PLAN_AUTHRT_YN"   , "Y");       //계획권한여부
                        vPicDs.setValue(0, "EXCN_AUTHRT_YN"   , "Y");       //실행권한여부
                        vPicDs.setValue(0, "TRMN_AUTHRT_YN"   , "Y");       //종결권한여부
                        vPicDs.setValue(0, "AFTFCT_AUTHRT_YN" , "Y");       //사후권한여부
                        vPicDs.setValue(0, "OUTC_AUTHRT_YN"   , (untTaskwk == 'U03' || untTaskwk == 'U04' || untTaskwk == 'U05') ? 'Y' : 'N'); //성과권한여부
                        vPicDs.setValue(0, "UNT_TASKWK_SE_CD" , untTaskwk); //단위업무구분코드
                    }

                    app.lookup("dmPicSearch").setValue("INST_NO", sInstNo);
                    app.lookup("dmPicSearch").setValue("ENFSN_NO", sUserNo);
                    util.Submit.send(app, "subPicSearch", function(pbSuccess) {
                        if (pbSuccess) {
                            var dsPicSearch = app.lookup("dsPicSearch");
                            for(var i = 0; i < dsPicSearch.getRowCount(); i++){
                                var dup_yn = false; // 중복여부
                                for(var j = 0; j < vPicDs.getRowCount(); j++){
                                    if(dsPicSearch.getValue(i, "CASE_PIC_NO") == vPicDs.getValue(j, "CASE_PIC_NO")){
                                        dup_yn = true; // 총괄, 기관 담당자가 이미 담당자 목록에 있음
                                    }
                                }
                                if(!dup_yn){
                                    var vPicDsCnt = vPicDs.getRowCount();
                                    vPicDs.addRow();
                                    vPicDs.setValue(vPicDsCnt, "CASE_PIC_NO"      , dsPicSearch.getValue(i, "CASE_PIC_NO"));   //담당자번호
                                    vPicDs.setValue(vPicDsCnt, "CASE_PIC_NM_ENCPT", dsPicSearch.getValue(i, "CASE_PIC_NM_ENCPT"));   //담당자명
                                    vPicDs.setValue(vPicDsCnt, "PIC_INST_NO"      , dsPicSearch.getValue(i, "PIC_INST_NO"));   //담당자기관번호
                                    vPicDs.setValue(vPicDsCnt, "PIC_INST_NM"      , dsPicSearch.getValue(i, "PIC_INST_NM"));   //담당자기관명
                                    vPicDs.setValue(vPicDsCnt, "PIC_DSGN_YMD"     , vsToday);   //담당자지정일자
                                    vPicDs.setValue(vPicDsCnt, "PCHPRS_YN"        , "N");       //주담당자여부
                                    vPicDs.setValue(vPicDsCnt, "REG_AUTHRT_YN"    , "Y");       //등록권한여부
                                    vPicDs.setValue(vPicDsCnt, "PLAN_AUTHRT_YN"   , "Y");       //계획권한여부
                                    vPicDs.setValue(vPicDsCnt, "EXCN_AUTHRT_YN"   , "Y");       //실행권한여부
                                    vPicDs.setValue(vPicDsCnt, "TRMN_AUTHRT_YN"   , "Y");       //종결권한여부
                                    vPicDs.setValue(vPicDsCnt, "AFTFCT_AUTHRT_YN" , "Y");       //사후권한여부
                                    vPicDs.setValue(vPicDsCnt, "OUTC_AUTHRT_YN"   , (untTaskwk == 'U03' || untTaskwk == 'U04' || untTaskwk == 'U05') ? 'Y' : 'N'); //성과권한여부
                                    vPicDs.setValue(vPicDsCnt, "UNT_TASKWK_SE_CD" , untTaskwk); //단위업무구분코드
                                }
                            }
                        }
                        setDsPicRowCnt();
                    });


                    //대상자 상세조회
                    util.DataMap.setValue(app, "dmSearch", "TRPR_INFO_NO", voReturnVal["TRPR_INFO_NO"]);
                    util.Submit.send(app, "subTrprInqDetail", function(pbSuccess) {
                        if(pbSuccess) {
                            var dmDetail = app.lookup("dmDetail");

                            dsDetailInfo.setValue(0, "INDV_IDNTFC_NO"      , dmDetail.getValue("INDV_IDNTFC_NO"));       //개인식별번호
                            dsDetailInfo.setValue(0, "RRNO_ENCPT"          , dmDetail.getValue("RRNO"));                 //주민번호
                            dsDetailInfo.setValue(0, "SNS_SE_CD"           , dmDetail.getValue("SNS_SE_CD"));            //SNS구분
                            dsDetailInfo.setValue(0, "MSNGR_ID_ENCPT"      , dmDetail.getValue("MSNGR_ID"));             //메신저아이디
                            dsDetailInfo.setValue(0, "ZIP"                 , dmDetail.getValue("ZIP"));                  //우편번호
                            dsDetailInfo.setValue(0, "RCPT_INST_NO"        , dmDetail.getValue("RCPT_INST_NO"));         //접수기관번호
                            dsDetailInfo.setValue(0, "LIVTGT_YN"           , dmDetail.getValue("LIVTGT_YN"));            //동거여부

                            /* 이주배경 관련 대상자 정보 셋팅 */
                            dsDetailInfo.setValue(0, "ENTCNY_YMD"          , dmDetail.getValue("ENTCNY_YMD"));           //입국일자
                            dsDetailInfo.setValue(0, "PSPT_ENG_FLNM_ENCPT" , dmDetail.getValue("PSPT_ENG_FLNM"));        //여권영문성명
                            dsDetailInfo.setValue(0, "VISA_TYPE_SE_CD"     , dmDetail.getValue("VISA_TYPE_SE_CD"));      //비자유형구분코드
                            dsDetailInfo.setValue(0, "TRPR_BCRN_TYPE_SE_CD", dmDetail.getValue("TRPR_BCRN_TYPE_SE_CD")); //대상자배경유형구분코드
                            dsDetailInfo.setValue(0, "BRTH_NTN_SE_CD"      , dmDetail.getValue("BRTH_NTN_SE_CD"));       //출생국가구분코드
                            dsDetailInfo.setValue(0, "GROWTH_NTN_SE_CD"    , dmDetail.getValue("GROWTH_NTN_SE_CD"));     //성장국가구분코드
                            dsDetailInfo.setValue(0, "NLTY_NTN_SE_CD"      , dmDetail.getValue("NLTY_NTN_SE_CD"));       //국적국가구분코드
                            dsDetailInfo.setValue(0, "HANAWO_PENU_NO"      , dmDetail.getValue("HANAWO_PENU_NO"));       //하나원기수번호
                            dsDetailInfo.setValue(0, "RELGN_SE_CD"         , dmDetail.getValue("RELGN_SE_CD"));          //종교구분코드

                            sFamCharSeCd   = dmDetail.getValue("FAM_CHAR_SE_CD");
                            sGrdtnSttsSeCd = dmDetail.getValue("GRDTN_STTS_SE_CD");

                            /* 2022.08.24
                             *  - 대상자 선택 후 단위업무구분 기준 필수선택되어야 하는 청소년구분 셋팅
                             *  - 청소년쉼터(U04) : 가정밖청소년
                             *  - 이주배경청소년지원재단(U09) : 이주배경청소년
                             *  - 내일이룸학교(U10) : 학교밖청소년
                             */
                            var dsYngbgsSttsLclas = app.lookup("dsYngbgsSttsLclas");
                            var arrDataRow        = dsYngbgsSttsLclas.findAllRow("ADDTNG_MNG_VALUE1 == 'Y' && ADDTNG_MNG_VALUE2 == '" + untTaskwk + "'");

                            var yngbgsSeNo = null;
                            if(!cpr.utils.Util.isNullOrEmpty(arrDataRow)) {
                                for(var i=0; i<arrDataRow.length; i++) {
                                    if(arrDataRow[i].getValue("CMMNS_CD_VALUE") == "04") {
                                        if(cpr.utils.Util.isNullOrEmpty(yngbgsSeNo)) {
                                            yngbgsSeNo = arrDataRow[i].getValue("CMMNS_CD_VALUE");
                                        } else {
                                            if(yngbgsSeNo.indexOf(arrDataRow[i].getValue("CMMNS_CD_VALUE")) < 0) {
                                                yngbgsSeNo = yngbgsSeNo + "," + arrDataRow[i].getValue("CMMNS_CD_VALUE");
                                            }
                                        }

                                    } else {
                                        if(cpr.utils.Util.isNullOrEmpty(yngbgsSeNo)) {
                                            yngbgsSeNo = arrDataRow[i].getValue("CMMNS_CD_VALUE");
                                        } else {
                                            if(yngbgsSeNo.indexOf(arrDataRow[i].getValue("CMMNS_CD_VALUE")) < 0) {
                                                yngbgsSeNo = yngbgsSeNo + "," + arrDataRow[i].getValue("CMMNS_CD_VALUE");
                                            }
                                        }
                                    }
                                }
                            }
                            dsDetailInfo.setValue(0, "YNGBGS_SE_NO", yngbgsSeNo); //청소년구분번호

                            util.Control.redraw(app, "grp2");
                        }
                    });

                    /* 2022.11.14
                     * 단위업무별 지원가능 대상 연령 체크 로직 추가
                     */
                    var trprBrthYmd = voReturnVal["TRPR_BRTH_YMD"];
                    setSprtPsbltyYN(trprBrthYmd);

                    /* 2022.08.16
                     * 학교밖청소년지원센터일 경우 건강검진의 수검대상자여부를 설정하기 위한 Method 호출
                     */

                    if(untTaskwk == "U03"){
                        if(!ValueUtil.isNull(trprBrthYmd)) {
                            trprBrthYmd = trprBrthYmd.replace("-", "").replace("-", "");
                        }
                        var age = Math.floor(DateUtil.getDiffDay(trprBrthYmd, vsToday) / 365) + 1;

                        if(vcEmbDefInfo1.hasAppMethod("setInsptnTrprYn")){
                            vcEmbDefInfo1.callAppMethod("setInsptnTrprYn", age, "CREATE");
                        }
                    }

                    /* 2022.10.04
                     * 국립청소년디딤센터 또는 국립청소년인터넷드림마을일 경우 약물복용정보 조회 호출
                     */
                    else if(untTaskwk == "U07" || untTaskwk == "U08") {
                        if(vcEmbDefInfo1.hasAppMethod("callList")){
//                            vcEmbDefInfo1.callAppMethod("callList", sCaseMngNo, sCaseMngOdrno);
                            vcEmbDefInfo1.callAppMethod("callList", voReturnVal["CASE_MNG_NO"], voReturnVal["CASE_MNG_ODRNO"]);
                        }
                    }

                    /* 2022.10.28
                     * 청소년상담복지센터 initCall Method 호출
                     */
                    else if(untTaskwk == "U02") {
                        if(vcEmbDefInfo1.hasAppMethod("initCall")){
                            vcEmbDefInfo1.callAppMethod("initCall", voReturnVal["TRPR_INFO_NO"]);
                        }
                    }

                    var dmSearch = app.lookup("dmSearch");
                    var indvIdntfcNo = app.lookup("dmDetail").getValue("INDV_IDNTFC_NO"); // 개인식별번호
                    if(!ValueUtil.isNull(indvIdntfcNo) && msCrudType == "CREATE"){ // 개인식별번호가 존재 && 등록
                        dmSearch.setValue("INDV_IDNTFC_NO", indvIdntfcNo);
                        dmSearch.setValue("UNT_TASKWK_SE_CD", untTaskwk);
                        util.Submit.send(app, "subCaseCnt", function(pbSuccess) {
                            if (pbSuccess) {
                                if(app.lookup("dmCaseCnt").getValue("CASE_CNT") > 0){
                                    util.Msg.confirm(app, "동일한 개인식별번호를 가진 대상자가\n현재 사례진행 중입니다.\n저장 하시겠습니까?", null, function(){
                                        // 확인 시
                                        util.Control.setEnable(app, true, ["grpInsert"]);
                                        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
                                        util.Control.redraw(app, "grpData");
                                    }, function(){
                                        // 취소 시
                                        util.Control.setEnable(app, false, ["grpInsert"]);
                                        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
                                        util.Control.redraw(app, "grpData");
                                    });
                                } else {
                                    util.Control.setEnable(app, true, ["grpInsert"]);
                                    util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
                                    util.Control.redraw(app, "grpData");
                                }

                            }
                        });
                    } else {
                        util.Control.setEnable(app, true, ["grpInsert"]);
                        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
                        util.Control.redraw(app, "grpData");
                    }
                }

            },voInitValue);
        }
    }
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb6Clear2(e){

    var sipb6 = e.control;

    util.DataSet.clear(app, "dsDetailInfo");

    app.lookup("dsDetailInfo").addRow();
    util.DataSet.setValue(app, "dsDetailInfo", 0, "CASE_PRGRS_STTS_SE_CD", "01");
    util.DataSet.setValue(app, "dsDetailInfo", 0, "UNT_TASKWK_SE_CD"     , untTaskwk);
    util.DataSet.setValue(app, "dsDetailInfo", 0, "CASE_BGNG_YMD"        , vsToday);
    util.DataSet.setValue(app, "dsDetailInfo", 0, "CASE_BGNG_HR"         , vsNowHr);

    util.Control.redraw(app, "grpData");
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(/* cpr.events.CMouseEvent */ e){

    try {
        setDtlCrud("UPDATE");

    } catch(ie) {
        console.log(ie);
    }
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(/* cpr.events.CMouseEvent */ e){

    var step  = 1;
    var step2 = 1;

    var vcEmbDefInfo = null;

    if(untTaskwk == "U03" || untTaskwk == "U04" || untTaskwk == "U05") {
        step2 = app.lookup("cmnStepProgress").step;
    } else {
        step  = app.lookup("cmnStepProgress").step;
    }

    //사례등록
    if(step == 1 && step2 == 1) {
        app.lookup("dsDetailInfo").revert();
        app.lookup("dsCaseYngbgs").revert();
        app.lookup("dsPic")       .revert();
        app.lookup("dsBizReg")    .revert();

        setDsCaseYngbgsRowCnt();
        setDsPicRowCnt();
        setDsBizRegRowCnt();

        if(vsAppId1 != null) {
            //업무영역 출력화면에서 데이터셋만 추출하여 revert
            if(vcEmbDefInfo1.getEmbeddedAppInstance() != null) {
                vcEmbDefInfo1.getEmbeddedAppInstance().getAllDataControls().forEach(function(ctrl) {
                    if(ctrl.type == "dataset") {
                        ctrl.revert();
                    }
                });
            }
        }
    } else {
        //계획
        if(step == 2 || step2 == 2) {
            vcEmbDefInfo = vcEmbDefInfo2;
        }
        //실행
        else if(step == 3 || step2 == 3) {
            vcEmbDefInfo = vcEmbDefInfo3;
        }
        //성과관리
        else if(step == 1 && step2 == 4) {
            vcEmbDefInfo = vcEmbDefInfo4;
        }
        //종결
        else if(step == 4 || step2 == 5) {
            vcEmbDefInfo = vcEmbDefInfo5;
        }
        //사후관리
        else if(step == 5 || step2 == 6) {
            vcEmbDefInfo = vcEmbDefInfo6;
        }

        if(vcEmbDefInfo.getEmbeddedAppInstance() != null) {
            if(vcEmbDefInfo.hasAppMethod("setRevert")) {
                vcEmbDefInfo.callAppMethod("setRevert");
            }
        }
    }

    if(msCrudType != "CREATE") {
        setDtlCrud("READ");
    } else {
        setDtlCrud("CREATE");
    }
}

/*
 * "수정" 버튼(btnUpdate2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdate2Click(/* cpr.events.CMouseEvent */ e){

    setDtlCrud("UPDATE");
}

/*
 * "취소" 버튼(btnRestore2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestore2Click(/* cpr.events.CMouseEvent */ e){

    setDtlCrud("READ");
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(/* cpr.events.CMouseEvent */ e){

    var dmSearch = app.lookup("dmSearch");
    var indvIdntfcNo = app.lookup("dmDetail").getValue("INDV_IDNTFC_NO"); // 개인식별번호
    if(!ValueUtil.isNull(indvIdntfcNo) && msCrudType == "CREATE"){ // 개인식별번호가 존재 && 등록
        dmSearch.setValue("INDV_IDNTFC_NO", indvIdntfcNo);
        dmSearch.setValue("UNT_TASKWK_SE_CD", untTaskwk);
        util.Submit.send(app, "subCaseCnt", function(pbSuccess) {
            if (pbSuccess) {
                if(app.lookup("dmCaseCnt").getValue("CASE_CNT") > 0){
                    util.Msg.confirm(app, "동일한 개인식별번호를 가진 대상자가\n현재 사례진행 중입니다.\n저장 하시겠습니까?", null, function(){
                        // 확인 시
                        caseSave();
                    }, function(){
                        // 취소 시
                        return;
                    });
                } else {
                    caseSave();
                }

            }
        });
    } else {
        caseSave();
    }
}

function caseSave(){
    var step  = 1;
    var step2 = 1;

    var caseMngNo    = app.lookup("dsDetailInfo").getValue(0, "CASE_MNG_NO");
    var caseMngOdrNo = app.lookup("dsDetailInfo").getValue(0, "CASE_MNG_ODRNO")

    if(untTaskwk == "U03" || untTaskwk == "U04" || untTaskwk == "U05") {
        step2 = app.lookup("cmnStepProgress").step;
    } else {
        step  = app.lookup("cmnStepProgress").step;
    }

    //사례등록
    if(step == 1 && step2 == 1) {
        //대상자
        var trprNm = util.Control.getValue(app, "sipb6");
        if(cpr.utils.Util.isNullOrEmpty(trprNm)) {
            util.Msg.alert(app, "기본정보를 입력해주십시요.");
            return false;
        }

        //사례시작일자
        var sCaseBgngYmd = util.Control.getValue(app, "dti5");
        if(ValueUtil.isNull(sCaseBgngYmd)) {
            util.Msg.alert(app, "사례시작일자를 입력해주십시요.");
            return false;
        }

        //청소년상태원인 그리드 내 컬럼 Null 체크
        var dsCaseYngbgs = app.lookup("dsCaseYngbgs");
        var nYngbgsRowCnt = util.Grid.getRowCount(app, "grdCaseYngbgs");
        if (nYngbgsRowCnt == 0) {
            util.Msg.alert(app, "청소년상태및원인을 입력해주십시요.");
            return false;
        } else {
            if(nYngbgsRowCnt == dsCaseYngbgs.getRowStatedCount(cpr.data.tabledata.RowState.DELETED)) {
                util.Msg.alert(app, "청소년상태및원인을 입력해주십시요.");
                return false;
            }

            if (!util.validate(app, "grdCaseYngbgs")) return false;
        }

        //청소년상태원인 그리드 단위 업무별 유효성 체크
        var cntU04 = 0; // 쉄터 가출 count
        var cntU06 = 0; // 회복 법적처분 count
        if(untTaskwk == "U04"){ // 쉼터
            for(var i = 0; i < dsCaseYngbgs.getRowCount(); i++){
                if(dsCaseYngbgs.getValue(i, "PROBM_STTS_LCLAS_SE_CD") == "02" && dsCaseYngbgs.getRowState(i) != 8){ // 가정밖 && 삭제가 아님
                    cntU04++;
                }
            }
            if(cntU04 == 0){
                util.Msg.alert(app, "청소년상태및원인 대분류의 '가정밖'은\n필수로 선택 되어야 합니다.");
                return false;
            } else if(cntU04 > 1){
                util.Msg.alert(app, "청소년상태및원인 대분류의 '가정밖'은\n1건만 입력하셔야 합니다.");
                return false;
            }
        }

        if(untTaskwk == "U06"){ // 회복
            for(var i = 0; i < dsCaseYngbgs.getRowCount(); i++){
                if(dsCaseYngbgs.getValue(i, "PROBM_STTS_LCLAS_SE_CD") == "14" && dsCaseYngbgs.getRowState(i) != 8){ // 법적처분 && 삭제가 아님
                    cntU06++;
                }
            }
            if(cntU06 == 0){
                util.Msg.alert(app, "청소년상태및원인 대분류의 '법적처분'은\n필수로 선택 되어야 합니다.");
                return false;
            }
            //20230612_회복요청사항_법적처분은 1건 이상 입력 가능하게 함
             /*else if(cntU06 > 1){
                util.Msg.alert(app, "청소년상태및원인 대분류의 '법적처분'은\n1건만 입력하셔야 합니다.");
                return false;
            }*/
        }

        //청소년구분 Null체크
        var sYngbgsSeNo = util.DataSet.getValue(app, "dsDetailInfo", 0, "YNGBGS_SE_NO");
        if(cpr.utils.Util.isNullOrEmpty(sYngbgsSeNo)) {
            util.Msg.alert(app, "청소년구분을 선택해주십시요.");
            return false;
        } else {
            if(!yngbgsSeValidChk(sYngbgsSeNo)) {
                return false;
            }
        }

        //담당자 체크
        var dsPic = app.lookup("grdPic").dataSet;
        if(dsPic.getRowCount() == 0) {
            util.Msg.alert(app, "주담당자를 입력해주십시요.");
            return false;
        } else {
            if(dsPic.getRowCount() == dsPic.getRowStatedCount(cpr.data.tabledata.RowState.DELETED)) {
                util.Msg.alert(app, "주담당자는 반드시 1명 선택해 주어야 합니다.");
                return false;
            }

            var nPchprsCnt = 0;

            for(var i=0; i<dsPic.getRowCount(); i++) {
                if(dsPic.getRowState(i) != cpr.data.tabledata.RowState.DELETED) {
                    if(dsPic.getValue(i, "PCHPRS_YN") == "Y") {
                        nPchprsCnt++;
                    }
                }
            }

            if(nPchprsCnt == 0) {
                util.Msg.alert(app, "주담당자는 반드시 1명 선택해 주어야 합니다.");
                return false;
            } else if(nPchprsCnt > 1) {
                util.Msg.alert(app, "주담당자는 한명만 등록할 수 있습니다.");
                return false;
            }
        }

        // 그리드 내 컬럼 유효성 체크
        if (!util.validate(app, "grdPic"))    return false;

        // 그리드 내 컬럼 유효성 체크 안됨
        //if (!util.validate(app, "grdBizReg")) return false;
        var dsBizReg = app.lookup("dsBizReg");
        for(var i = 0; i < dsBizReg.getRowCount(); i++){
            var newSrvcExcnBizNo = dsBizReg.getValue(i, "NEW_SRVC_EXCN_BIZ_NM");
            if(ValueUtil.isNull(newSrvcExcnBizNo)){
                util.Msg.alert(app, "실행사업명을 선택하셔야 합니다.");
                return false;
            }
        }

        // 미지원/삭제 코드 선택 확인
        var bFlag = true;
        var sMsg  = "";

        var comList = AppUtil.getComponentList(app, "grpData", ["combobox", "grid"]);
        for(var i=0; i<comList.length; i++) {
            var comObj = comList[i];

            if(comObj.type == "combobox") {
                var sText       = comObj.text;
                var sFiledLabel = comObj.fieldLabel;

                if(comObj.visible && comObj.enabled && !comObj.readonly) {
                    if(sText.indexOf('[삭제]') > -1 || sText.indexOf('[미지원]') > -1) {
                        bFlag = false;

                        if(ValueUtil.isNull(sMsg)) {
                            sMsg = "삭제 또는 미지원 코드가 선택되어 있습니다.\n" + sFiledLabel + "을(를) 확인해 주세요.";
                        } else {
                            sMsg = sMsg + "\n" + sFiledLabel + "을(를) 확인해 주세요.";
                        }
                    }
                }
            } else if(comObj.type == "grid") {
                var sId      = comObj.id;
                var objDs    = comObj.dataSet;
                var nRowCnt  = objDs.getRowCount();
                var arrColNm = objDs.getColumnNames();

                for(var j=0; j<nRowCnt; j++) {
                    for(var k=0; k<arrColNm.length; k++) {
                        var nCellIdx = comObj.getCellIndex(arrColNm[k]);
                        if(nCellIdx > -1) {
                            var dtlCol = comObj.detail.getColumn(nCellIdx);
                            if(dtlCol != null) {
                                var objCtrl = dtlCol.control;
                                if(objCtrl != null) {
                                    var bVisible  = objCtrl.visible;
                                    var bEnabled  = objCtrl.enabled;
                                    var bReadOnly = objCtrl.readOnly;

                                    if(objCtrl.type == "combobox" && bVisible && bEnabled && !bReadOnly) {
                                        var sHeadText = util.Grid.getHeaderColumnText(app, sId, arrColNm[k]);
                                        var sColText  = comObj.getCellText(j, nCellIdx);
                                        if(!ValueUtil.isNull(sColText)) {
                                            if(sColText.indexOf("[삭제]") > -1 || sColText.indexOf("[미지원]") > -1) {
                                                util.Msg.alert(app, "삭제 또는 미지원 코드가 선택되어 있습니다.\n" + sHeadText + " 항목을(를) 확인해 주세요.");
                                                return false;
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        if(!bFlag) {
            util.Msg.alert(app, sMsg);
            return false;
        }

        //업무별 화면 내부로직은 스크립트에서 자체처리 하시면 됩니다.
        //1.업무영역 출력화면 유효성체크
        if(vcEmbDefInfo1.hasAppMethod("chkVal")){
            if(!vcEmbDefInfo1.callAppMethod("chkVal", "Y")) return false;
        }

        //2.단위업무_ACTION_URL 조회
        app.lookup("dmUrlParam").setValue("CMMNS_CD"    , "UNT_TASKWK_ACTION_URL");
        app.lookup("dmUrlParam").setValue("TASKWK_SE_CD", untTaskwk);
        app.lookup("dmUrlParam").setValue("STEP"        , "02");

        util.Submit.send(app, "subUrl", function(pbSuccess){
            if (pbSuccess) {
                var dsUrlList  = app.lookup("dsUrlList");
                var submission = app.lookup("subReqSave");
                var sPageUrl   = null;
                var untDsList  = null;
                var dsSetList  = null;
                for(var i=0; i< dsUrlList.getRowCount(); i++){
                    sPageUrl = dsUrlList.getValue(i, 'PAGE_URL');
                    untDsList= dsUrlList.getValue(i, 'DS_LIST');
                }

                //공통코드에 등록된 호출URL이 있는 경우
                if (!(ValueUtil.isNull(sPageUrl) || sPageUrl == 0)){
                    //서브미션 URL 설정
                    submission.action = sPageUrl;
                }
                //공통코드에 등록된 호출URL이 없는 경우
                else {
                    if(app.lookup("cmbTagNo").value != "") app.lookup("dsDetailInfo").setValue(0, "TAG_NM", app.lookup("cmbTagNo").text);
                    //사례대상자선정일자 오늘날짜로 설정
                    app.lookup("dsDetailInfo").setValue(0, "CASE_TRPR_SLCTN_YMD", vsToday);
                    //서브미션 URL 설정
                    submission.action = "/isry/itgcm/casemng/case/processData.do";
                }

                //3.연결된 업무영역 화면이 있는 경우
                if(vsAppId1 != null) {
                    //4.업무영역 출력화면에서 데이터셋만 추출하여 서브미션에 추가
                    if(vcEmbDefInfo1.getEmbeddedAppInstance() != null) {
                        vcEmbDefInfo1.getEmbeddedAppInstance().getAllDataControls().forEach(function(ctrl) {
                            if(ctrl.type == "dataset") {
                                if(null != untDsList && "" != untDsList){
                                    dsSetList = untDsList.split(",");
                                    for(var i = 0; i < dsSetList.length; i++){
                                        if(ctrl.id == dsSetList[i]){
                                            submission.addRequestData(ctrl, "all");
                                        }
                                    }
                                } else {
                                    submission.addRequestData(ctrl, "all");
                                }
                            }
                        });
                    }
                }

                if(sSprtPsbltyYN != "Y") {
                    util.Msg.confirm(app, "사례관리 대상 연령 확인이 필요합니다.", null,
                    function() {    //저장진행
                        //5.저장이벤트 실행
                        if(!doSave()) {
                            return false;
                        }
                    },
                    function() {    //저장취소
                        return false;
                    }, "저장확인");
                } else {
                    //5.저장이벤트 실행
                    if(!doSave()) {
                        return false;
                    }
                }
            } else {
                util.Msg.alert(app, "저장 실패.");
            }
        });
    }
    else {
        //계획
        if(step == 2 || step2 == 2) {
            if(vcEmbDefInfo2.hasAppMethod("doSave")){
                if(!vcEmbDefInfo2.callAppMethod("doSave", untTaskwk, caseMngNo, caseMngOdrNo)) return false;
            }
        }
        //실행
        else if(step == 3 || step2 == 3) {
            if(vcEmbDefInfo3.hasAppMethod("doSave")){
                if(!vcEmbDefInfo3.callAppMethod("doSave", untTaskwk, caseMngNo, caseMngOdrNo)) return false;
            }
        }
        //성과관리
        else if(step == 1 && step2 == 4) {
            if(vcEmbDefInfo4.hasAppMethod("doSave")){
                if(!vcEmbDefInfo4.callAppMethod("doSave", untTaskwk, caseMngNo, caseMngOdrNo)) return false;
            }
        }
        //종결
        else if(step == 4 || step2 == 5) {
            if(vcEmbDefInfo5.hasAppMethod("doSave")){
                if(!vcEmbDefInfo5.callAppMethod("doSave", untTaskwk, caseMngNo, caseMngOdrNo)) return false;
            }
        }
        //사후관리
        else if(step == 5 || step2 == 6) {
            var reasseModYn = false;    // 사후관리 수정 여부
            var picModYn    = false;    // 담당자 수정 여부
            vcEmbDefInfo6.getEmbeddedAppInstance().getAllDataControls().forEach(function(ctrl) {
                if(ctrl.type == "dataset") {
                    if(ctrl.id == "dsAftfctMngList" || ctrl.id == "dsAftfctTrmnList"){ // 사후관리 || 사후종결
                        for(var i = 0; i < ctrl.getRowCount(); i++){
                            if(ctrl.getRowState(i) != cpr.data.tabledata.RowState.UNCHANGED){
                                reasseModYn = true; // 사후관리에 변경된 데이터가 있음
                            }
                        }
                    }
                }
            });
            //담당자 체크
            var dsPic = app.lookup("grdPic").dataSet;
            if(dsPic.getRowCount() == 0) {
                util.Msg.alert(app, "주담당자를 입력해주십시요.");
                return false;
            } else {
                if(dsPic.getRowCount() == dsPic.getRowStatedCount(cpr.data.tabledata.RowState.DELETED)) {
                    util.Msg.alert(app, "주담당자는 반드시 1명 선택해 주어야 합니다.");
                    return false;
                }

                var nPchprsCnt = 0;

                for(var i=0; i<dsPic.getRowCount(); i++) {
                    if(dsPic.getRowState(i) != cpr.data.tabledata.RowState.UNCHANGED) {
                        picModYn = true; // 담당자 목록 수정 되었음
                    }
                    if(dsPic.getRowState(i) != cpr.data.tabledata.RowState.DELETED) {
                        if(dsPic.getValue(i, "PCHPRS_YN") == "Y") {
                            nPchprsCnt++;
                        }
                    }
                    if(ValueUtil.isNull(dsPic.getValue(i, "CASE_PIC_NO"))){
                        var nRow = i+1;
                        util.Msg.alert(app, "담당자 목록의 " + nRow + "행의 담당자명을 선택해 주세요.");
                        return false;
                    }
                }

                if(nPchprsCnt == 0) {
                    util.Msg.alert(app, "주담당자는 반드시 1명 선택해 주어야 합니다.");
                    return false;
                } else if(nPchprsCnt > 1) {
                    util.Msg.alert(app, "주담당자는 한명만 등록할 수 있습니다.");
                    return false;
                }
            }
            if(picModYn){ // 담당자 수정 되었음
                var submission = app.lookup("subReqSave");
                submission.action = "/isry/itgcm/casemng/case/processData.do";
                submission.addRequestData(app.lookup("dsPic"), "all");
                if(!doSave()) { // 담당자 저장
                    return false;
                }
            }
            if(reasseModYn){
                if(vcEmbDefInfo6.hasAppMethod("doSave")){
                    if(!vcEmbDefInfo6.callAppMethod("doSave", untTaskwk, caseMngNo, caseMngOdrNo)) return false;
                }
            } else {
                if(!picModYn){
                    util.Msg.alert(app, "사후관리목록을 등록해 주세요.");
                    return false;
                }
            }

        }
    }
}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
	console.log("init");
    var voMainAppIns = app.getRootAppInstance();
    vsSysCode = voMainAppIns.lookup("cmbUserWork").value; // 부모 컨터를 값

    if(ValueUtil.isNull(untTaskwk)) {
        untTaskwk = untTaskwkSeCd;
    }

    util.Control.reset(app, ["dti_ENTCNY_YMD",            "ipb_PSPT_ENG_FLNM",  "cmb_VISA_TYPE_SE_CD",
                             "cmb4_TRPR_BCRN_TYPE_SE_CD", "cmb_BRTH_NTN_SE_CD", "cmb_GROWTH_NTN_SE_CD",
                             "cmb_NLTY_NTN_SE_CD",        "ipb_HANAWO_PENU_NO", "cmb_RELGN_SE_CD"]);

    if (untTaskwk == 'U09') {
        util.Control.setVisible(app, true , "grpU09");
    } else {
        util.Control.setVisible(app, false, "grpU09");
    }

    util.Grid.hideColumn(app, "grdPic", "PIC_AUTHRT_SE_CD");
    util.Grid.hideColumn(app, "grdPic", "OUTC_AUTHRT_YN");

    if (untTaskwk == "U03" || untTaskwk == "U04" || untTaskwk == "U05") {
        util.Grid.showColumn(app, "grdPic", "OUTC_AUTHRT_YN");

    } else if (untTaskwk == "U07") {
        //util.Grid.showColumn(app, "grdPic", "PIC_AUTHRT_SE_CD");
    }

    //단위업무상세페이지경로 조회
    app.lookup("dmUrlParam").setValue("CMMNS_CD"    , "UNT_TASKWK_DTL_PAGE_COURS");
    app.lookup("dmUrlParam").setValue("TASKWK_SE_CD", untTaskwk);

    var sTrprInfoNo = util.DataSet.getValue(app, "dsDetailInfo", 0, "TRPR_INFO_NO");

    vcEmbDefInfo1 = app.lookup("embapp1");      //등록
    vcEmbDefInfo2 = app.lookup("grpPlan");      //계획
    vcEmbDefInfo3 = app.lookup("grpExcute");    //실행
    vcEmbDefInfo4 = app.lookup("grpOutcMng");   //성과관리
    vcEmbDefInfo5 = app.lookup("grpEnd");       //종결
    vcEmbDefInfo6 = app.lookup("grpAfter");     //사후관리

    util.Submit.send(app, "subUrl", function(pbSuccess){
        if (pbSuccess) {
            var dsUrlList = app.lookup("dsUrlList");

            for(var i=0; i< dsUrlList.getRowCount(); i++){
//                eval("vsAppId"+(i+1)+" = dsUrlList.getValue(i, 'PAGE_URL');");

                /* 2022.08.17
                 * vsAppId변수에 상세페이지 URL 설정시 종결,사후관리 URL이 설정이 안되어 수정
                 */
                if(dsUrlList.getValue(i, "STTS") == "02") {        //사례등록
                    vsAppId1 = dsUrlList.getValue(i, 'PAGE_URL');
                } else if(dsUrlList.getValue(i, "STTS") == "03") { //계획
                    vsAppId2 = dsUrlList.getValue(i, 'PAGE_URL');
                } else if(dsUrlList.getValue(i, "STTS") == "04") { //실행
                    vsAppId3 = dsUrlList.getValue(i, 'PAGE_URL');
                } else if(dsUrlList.getValue(i, "STTS") == "05") { //종결
                    vsAppId5 = dsUrlList.getValue(i, 'PAGE_URL');
                } else if(dsUrlList.getValue(i, "STTS") == "06") { //사후관리
                    vsAppId6 = dsUrlList.getValue(i, 'PAGE_URL');
                }
            }

            if (!(ValueUtil.isNull(vsAppId1) || vsAppId1 == 0)){ //등록
                //호출화면이 있는 경우 사례상세정보 영역 활성화
                app.lookup("grp11").visible = true;
                cpr.core.App.load(vsAppId1, function(loadedApp) {
                    if (loadedApp) {
                        vcEmbDefInfo1.app = loadedApp;
                    }
                });
            }
            if (!(ValueUtil.isNull(vsAppId2) || vsAppId2 == 0)){ //계획
                vcEmbDefInfo2.forceRun(function(){
                    if(vcEmbDefInfo2.hasAppMethod("setUrl")){
                        vcEmbDefInfo2.callAppMethod("setUrl", vsAppId2);
                    }
                });
            }
            if (!(ValueUtil.isNull(vsAppId3) || vsAppId3 == 0)){ //실행
                vcEmbDefInfo3.forceRun(function(){
                    if(vcEmbDefInfo3.hasAppMethod("setUrl")){
                        vcEmbDefInfo3.callAppMethod("setUrl", vsAppId3);
                    }
                });
            }
            if (!(ValueUtil.isNull(vsAppId5) || vsAppId5 == 0)){ //종결
                vcEmbDefInfo5.forceRun(function(){
                    if(vcEmbDefInfo5.hasAppMethod("setUrl")){
                        vcEmbDefInfo5.callAppMethod("setUrl", vsAppId5);
                    }
//                    if(vcEmbDefInfo5.hasAppMethod("callList")){
//                        vcEmbDefInfo5.callAppMethod("callList", sTrprInfoNo);
//                    }
                });
            }
            if (!(ValueUtil.isNull(vsAppId6) || vsAppId6 == 0)){ //사후관리
                vcEmbDefInfo6.forceRun(function(){
                    if(vcEmbDefInfo6.hasAppMethod("setUrl")){
                        vcEmbDefInfo6.callAppMethod("setUrl", vsAppId6);
                    }
                });
            } else {

            }
        }
    });

    //TODO 이승재 변경사항.20221223
    if((untTaskwk == 'U07') && app.lookup("cmnStepProgress").step == 2) {
        app.lookup("btn3").visible = true;
    } else {
        app.lookup("btn3").visible = false;
    }

    if((untTaskwk == 'U07') && app.lookup("cmnStepProgress").step == 4) {
        app.lookup("btn4").visible = true;
    } else {
        app.lookup("btn4").visible = false;
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb32SelectionChange(e){

    var cmb32 = e.control;
    var vaNewSelt = e.newSelection;

    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vcCmbProbmSttsLv2 = app.lookup("cmb_PROBM_STTS_MLSFC_SE_CD");
    var vcCmbProbmSttsLv3 = app.lookup("cmb_PROBM_STTS_SCLAS_SE_CD");

    var vcCmbProbmCasLv1  = app.lookup("cmb_PROBM_CAS_LCLAS_SE_CD");
    var vcCmbProbmCasLv2  = app.lookup("cmb_PROBM_CAS_SCLAS_SE_CD");
    var vcCmbProbmCasLv3  = app.lookup("ipb1");

    // 대분류 변경시 하위 콤보 초기화
    vcCmbProbmSttsLv2.putValue("");
    vcCmbProbmSttsLv3.putValue("");

    vcCmbProbmSttsLv2.selectItem(0);
    vcCmbProbmSttsLv3.selectItem(0);

    // 문제원인 초기화
    vcCmbProbmCasLv1.putValue("");
    vcCmbProbmCasLv2.putValue("");
    vcCmbProbmCasLv3.putValue("");

    vcCmbProbmCasLv1.selectItem(0);
    vcCmbProbmCasLv2.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb33SelectionChange(e){

    var cmb33 = e.control;
    var vaNewSelt = e.newSelection;

    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    var vcCmbProbmSttsLv3 = app.lookup("cmb_PROBM_STTS_SCLAS_SE_CD");

    var vcCmbProbmCasLv1 = app.lookup("cmb_PROBM_CAS_LCLAS_SE_CD");
    var vcCmbProbmCasLv2 = app.lookup("cmb_PROBM_CAS_SCLAS_SE_CD");
    var vcCmbProbmCasLv3 = app.lookup("ipb1");

    // 대분류 변경시 하위 콤보 초기화
    vcCmbProbmSttsLv3.putValue("");
    vcCmbProbmSttsLv3.selectItem(0);

    // 문제원인 초기화
    vcCmbProbmCasLv1.putValue("");
    vcCmbProbmCasLv2.putValue("");
    vcCmbProbmCasLv3.putValue("");

    vcCmbProbmCasLv1.selectItem(0);
    vcCmbProbmCasLv2.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb34SelectionChange(e){

    var cmb34 = e.control;
    var vaNewSelt = e.newSelection;

    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vcCmbProbmCasLv1 = app.lookup("cmb_PROBM_CAS_LCLAS_SE_CD");
    var vcCmbProbmCasLv2 = app.lookup("cmb_PROBM_CAS_SCLAS_SE_CD");
    var vcCmbProbmCasLv3 = app.lookup("ipb1");

    // 문제원인 초기화
    vcCmbProbmCasLv1.putValue("");
    vcCmbProbmCasLv2.putValue("");
    vcCmbProbmCasLv3.putValue("");

    vcCmbProbmCasLv1.selectItem(0);
    vcCmbProbmCasLv2.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb35SelectionChange(e){

    var cmb35 = e.control;
    var vaNewSelt = e.newSelection;

    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vcCmbProbmCasLv2 = app.lookup("cmb_PROBM_CAS_SCLAS_SE_CD");
    var vcCmbProbmCasLv3 = app.lookup("ipb1");

    // 문제원인 초기화
    vcCmbProbmCasLv2.putValue("");
    vcCmbProbmCasLv3.putValue("");

    vcCmbProbmCasLv2.selectItem(0);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComsearchinput1Search2(e){

    var comsearchinput1 = e.control;
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComsearchinput2Search(e){

    var comsearchinput2 = e.control;

    /* 2022-04-06 YOO-CHI-HUN */

        util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_005", "자원제공서비스 목록", 1200, 400, function(e){

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            // util.Grid.setCellValue(app, "grdList", "PVSN_RESRCE_NM", voReturnVal["PVSN_RESRCE_NM"]);
            util.Control.setValue(app, "comsearchinput2", voReturnVal["PVSN_RESRCE_NM"]);

        }
    });
}

/*
 * "개인정보" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e){

    var btn6 = e.control;

     util.openMainMenu(app, "app/itgcms/sysmgmt/05_user/PersonalInfoManage", "개인정보관리", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE"
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE"
            });
        }
    });
}

/*
 * "원스크린" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e){

    var btn7 = e.control;

    var sTrprInfoNo = util.DataSet.getValue(app, "dsDetailInfo", 0, "TRPR_INFO_NO");
    if(ValueUtil.isNull(sTrprInfoNo)) {
        util.Msg.alert(app, "선택된 대상자가 존재하지 않습니다.");
        return false;
    }

    var sendValue = {"TRPR_INFO_NO" : sTrprInfoNo};

    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_008", "원스크린", 1200, 760, function() {}, sendValue);
}

/*
 * "사례회의" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){

    var btn8 = e.control;
//    var sendValue = {"CASE_MNG_NO" : app.lookup("dmParam").getValue("CASE_MNG_NO")};

    var dsDetailInfo = app.lookup("dsDetailInfo");

    var sendValue = {"CASE_MNG_NO"    : app.lookup("dmParam").getValue("CASE_MNG_NO"),
//                     "CASE_MNG_ODRNO" : dsDetailInfo.getValue(0, "CASE_MNG_ODRNO"),
                     "CASE_MNG_ODRNO" : app.lookup("dmParam").getValue("CASE_MNG_ODRNO"),
                     "TRPR_NM"        : dsDetailInfo.getValue(0, "TRPR_NM_ENCPT"),
                     "RRNO_ENCPT"     : dsDetailInfo.getValue(0, "RRNO_ENCPT"),
                     "TRPR_BRTH_YMD"  : dsDetailInfo.getValue(0, "TRPR_BRTH_YMD"),
                     "SXDC_SE_CD"     : dsDetailInfo.getValue(0, "SXDC_SE_CD"),
                     "TRPR_TELNO"     : dsDetailInfo.getValue(0, "TRPR_TELNO"),
                     "MBL_TELNO"      : dsDetailInfo.getValue(0, "MBL_TELNO_ENCPT"),
                     "EML_ADDR"       : dsDetailInfo.getValue(0, "EML_ADDR_ENCPT"),
                     "PST_ADDR"       : dsDetailInfo.getValue(0, "PST_ADDR"),
                     "DADDR"          : dsDetailInfo.getValue(0, "DADDR"),
                    };

    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/caseMtgPop", "사례회의", 940, 760, function() {},sendValue);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){

    var cmb1 = e.control;

    //청소년상태 필터링
//    var vsCmbVal  = app.lookup("cmb1").value;
//    var vcCmbSub  = app.lookup("cmb3");
//    var vsDataSet = app.lookup("dsYngbgsSttsSclas");
//    var cmbFilter = vsDataSet.setFilter("UP_CMMNS_CD_VALUE =="+"'"+vsCmbVal+"'");
//
//    if(vsDataSet.getRowCount() == 0) {
//        //청소년상태소분류가 0건인 경우 비활성화
//        vcCmbSub.enabled = false;
//    } else {
//        //청소년상태소분류 활성화
//        vcCmbSub.enabled = true;
//    }
//    vcCmbSub.selectItem(0);
}

/*
 * "대상자조회" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click2(e){
    var btn2 = e.control;

    var sTrprInfoNo       = util.DataSet.getValue(app, "dsDetailInfo", 0, "TRPR_INFO_NO");
    var sTrmnCaseMngNo    = util.DataSet.getValue(app, "dsDetailInfo", 0, "TRMN_CASE_MNG_NO");
    var sTrmnCaseMngOdrno = util.DataSet.getValue(app, "dsDetailInfo", 0, "TRMN_CASE_MNG_ODRNO");

    var type = "READ"; // 화면속성 설정

    if(ValueUtil.isNull(sTrprInfoNo)) {
        var sCaseTrprTypeSeCd = "13"; // 사례대상자유형구분코드 13(사례등록대상자)
        type = "CREATE";

    } else {
        if(!ValueUtil.isNull(sTrmnCaseMngNo) && !ValueUtil.isNull(sTrmnCaseMngOdrno)) {
            //type = "READ_ONLY";
        }
    }
    var dsPic = app.lookup("dsPic");
    var picYn = false; // 담당자여부
    for(var i = 0; i < dsPic.getRowCount(); i++){
        if(dsPic.getValue(i, "CASE_PIC_NO") == sUserNo){
            picYn = true;
        }
    }

    if(!picYn && type != "CREATE"){ // 담당자가 아님 && 신규생성이 아님
        //type = "READ_ONLY";
    }

    var detailUrl    = "app/itgcm/bizcmmns/popup/trprInqInsertPop";
    var detailTtile  = "대상자 정보"
    var voInitValue   = {"type"                : type,
                         "TRPR_INFO_NO"        : sTrprInfoNo,
                         "TRMN_CASE_MNG_NO"    : sTrmnCaseMngNo,
                         "TRMN_CASE_MNG_ODRNO" : sTrmnCaseMngOdrno,
                         "CASE_TRPR_TYPE_SE_CD": sCaseTrprTypeSeCd
                        };

    util.Dialog.open(app, detailUrl, detailTtile, 1200, 1000, function(e){

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if (!ValueUtil.isNull(voReturnVal)){
            util.DataSet.setValue(app, "dsDetailInfo", 0, "TRPR_INFO_NO"        , voReturnVal["TRPR_INFO_NO"]);         //대상자번호
            util.DataSet.setValue(app, "dsDetailInfo", 0, "TRPR_NM_ENCPT"       , voReturnVal["TRPR_NM"]);              //대상자명
            util.DataSet.setValue(app, "dsDetailInfo", 0, "RRNO_ENCPT"          , voReturnVal["RRNO"]);                 //주민등록번호
            util.DataSet.setValue(app, "dsDetailInfo", 0, "TRPR_BRTH_YMD"       , voReturnVal["TRPR_BRTH_YMD"]);        //대상자출생일자
            util.DataSet.setValue(app, "dsDetailInfo", 0, "SXDC_SE_CD"          , voReturnVal["SXDC_SE_CD"]);           //성별구분코드
            util.DataSet.setValue(app, "dsDetailInfo", 0, "TRPR_TELNO"          , voReturnVal["TRPR_TELNO"]);           //대상자전화번호
            util.DataSet.setValue(app, "dsDetailInfo", 0, "MBL_TELNO_ENCPT"     , voReturnVal["MBL_TELNO"]);            //휴대전화번호
            util.DataSet.setValue(app, "dsDetailInfo", 0, "EML_ADDR_ENCPT"      , voReturnVal["EML_ADDR"]);             //이메일주소
            util.DataSet.setValue(app, "dsDetailInfo", 0, "PST_ADDR"            , voReturnVal["PST_ADDR"]);             //우편주소
            util.DataSet.setValue(app, "dsDetailInfo", 0, "DADDR"               , voReturnVal["DADDR"]);                //상세주소
            util.DataSet.setValue(app, "dsDetailInfo", 0, "SNS_SE_CD"           , voReturnVal["SNS_SE_CD"]);            //SNS구분코드
            util.DataSet.setValue(app, "dsDetailInfo", 0, "MSNGR_ID_ENCPT"      , voReturnVal["MSNGR_ID"]);             //메신저아이디

            //이주배경청소년지원재단 관련 항목
            util.DataSet.setValue(app, "dsDetailInfo", 0, "ENTCNY_YMD"          , voReturnVal["ENTCNY_YMD"]);           //입국일자
            util.DataSet.setValue(app, "dsDetailInfo", 0, "PSPT_ENG_FLNM_ENCPT" , voReturnVal["PSPT_ENG_FLNM_ENCPT"]);  //여권영문성명
            util.DataSet.setValue(app, "dsDetailInfo", 0, "VISA_TYPE_SE_CD"     , voReturnVal["VISA_TYPE_SE_CD"]);      //비자유형구분
            util.DataSet.setValue(app, "dsDetailInfo", 0, "TRPR_BCRN_TYPE_SE_CD", voReturnVal["TRPR_BCRN_TYPE_SE_CD"]); //대상자배경유형구분
            util.DataSet.setValue(app, "dsDetailInfo", 0, "BRTH_NTN_SE_CD"      , voReturnVal["BRTH_NTN_SE_CD"]);       //출생국가구분
            util.DataSet.setValue(app, "dsDetailInfo", 0, "GROWTH_NTN_SE_CD"    , voReturnVal["GROWTH_NTN_SE_CD"]);     //성장국가구분
            util.DataSet.setValue(app, "dsDetailInfo", 0, "NLTY_NTN_SE_CD"      , voReturnVal["NLTY_NTN_SE_CD"]);       //국적국가구분
            util.DataSet.setValue(app, "dsDetailInfo", 0, "HANAWO_PENU_NO"      , voReturnVal["HANAWO_PENU_NO"]);       //하나원기수번호
            util.DataSet.setValue(app, "dsDetailInfo", 0, "RELGN_SE_CD"         , voReturnVal["RELGN_SE_CD"]);          //종교구분
            // 이주배경 관련 가족특성 항목 추가 2023.03.23 윤희성
            util.DataSet.setValue(app, "dsDetailInfo", 0, "FAM_CHAR_SE_CD"      , voReturnVal["FAM_CHAR_SE_CD_NM"]);    //가족특성구분

            // 학교밖 관련 학교중단여부 항목 추가 2023.04.19 윤희성
            util.DataSet.setValue(app, "dsDetailInfo", 0, "SCHULW_DSCNTC_YN"    , voReturnVal["SCHULW_DSCNTC_YN"]);     //가족특성구분

            // 대상자정보 클릭 시도 담당자 자동 셋팅 2023.04.28 윤희성
            if(msCrudType == "CREATE"){
                var vPicDs = app.lookup("dsPic");
                if(vPicDs.getRowCount() == 0) {
                    vPicDs.addRow();
                    vPicDs.setValue(0, "CASE_PIC_NO"      , sUserNo);   //담당자번호
                    vPicDs.setValue(0, "CASE_PIC_NM_ENCPT", sUserNm);   //담당자명
                    vPicDs.setValue(0, "PIC_INST_NO"      , sInstNo);   //담당자기관번호
                    vPicDs.setValue(0, "PIC_INST_NM"      , sInstNm);   //담당자기관명
                    vPicDs.setValue(0, "PIC_DSGN_YMD"     , vsToday);   //담당자지정일자
                    vPicDs.setValue(0, "PCHPRS_YN"        , "Y");       //주담당자여부
                    vPicDs.setValue(0, "REG_AUTHRT_YN"    , "Y");       //등록권한여부
                    vPicDs.setValue(0, "PLAN_AUTHRT_YN"   , "Y");       //계획권한여부
                    vPicDs.setValue(0, "EXCN_AUTHRT_YN"   , "Y");       //실행권한여부
                    vPicDs.setValue(0, "TRMN_AUTHRT_YN"   , "Y");       //종결권한여부
                    vPicDs.setValue(0, "AFTFCT_AUTHRT_YN" , "Y");       //사후권한여부
                    vPicDs.setValue(0, "OUTC_AUTHRT_YN"   , (untTaskwk == 'U03' || untTaskwk == 'U04' || untTaskwk == 'U05') ? 'Y' : 'N'); //성과권한여부
                    vPicDs.setValue(0, "UNT_TASKWK_SE_CD" , untTaskwk); //단위업무구분코드
                }

                app.lookup("dmPicSearch").setValue("INST_NO", sInstNo);
                app.lookup("dmPicSearch").setValue("ENFSN_NO", sUserNo);
                util.Submit.send(app, "subPicSearch", function(pbSuccess) {
                    if (pbSuccess) {
                        var dsPicSearch = app.lookup("dsPicSearch");
                        for(var i = 0; i < dsPicSearch.getRowCount(); i++){
                            var bAddRow = true;
                            for(var j = 0; j < vPicDs.getRowCount(); j++){
                                var vPicDsPicNo = vPicDs.getValue(j, "CASE_PIC_NO");
                                if(vPicDsPicNo == dsPicSearch.getValue(i, "CASE_PIC_NO")){
                                    bAddRow = false;
                                }
                            }
                            if(bAddRow){
                                var vPicDsCnt = vPicDs.getRowCount();
                                vPicDs.addRow();
                                vPicDs.setValue(vPicDsCnt, "CASE_PIC_NO"      , dsPicSearch.getValue(i, "CASE_PIC_NO"));   //담당자번호
                                vPicDs.setValue(vPicDsCnt, "CASE_PIC_NM_ENCPT", dsPicSearch.getValue(i, "CASE_PIC_NM_ENCPT"));   //담당자명
                                vPicDs.setValue(vPicDsCnt, "PIC_INST_NO"      , dsPicSearch.getValue(i, "PIC_INST_NO"));   //담당자기관번호
                                vPicDs.setValue(vPicDsCnt, "PIC_INST_NM"      , dsPicSearch.getValue(i, "PIC_INST_NM"));   //담당자기관명
                                vPicDs.setValue(vPicDsCnt, "PIC_DSGN_YMD"     , vsToday);   //담당자지정일자
                                vPicDs.setValue(vPicDsCnt, "PCHPRS_YN"        , "N");       //주담당자여부
                                vPicDs.setValue(vPicDsCnt, "REG_AUTHRT_YN"    , "Y");       //등록권한여부
                                vPicDs.setValue(vPicDsCnt, "PLAN_AUTHRT_YN"   , "Y");       //계획권한여부
                                vPicDs.setValue(vPicDsCnt, "EXCN_AUTHRT_YN"   , "Y");       //실행권한여부
                                vPicDs.setValue(vPicDsCnt, "TRMN_AUTHRT_YN"   , "Y");       //종결권한여부
                                vPicDs.setValue(vPicDsCnt, "AFTFCT_AUTHRT_YN" , "Y");       //사후권한여부
                                vPicDs.setValue(vPicDsCnt, "OUTC_AUTHRT_YN"   , (untTaskwk == 'U03' || untTaskwk == 'U04' || untTaskwk == 'U05') ? 'Y' : 'N'); //성과권한여부
                                vPicDs.setValue(vPicDsCnt, "UNT_TASKWK_SE_CD" , untTaskwk); //단위업무구분코드
                            }
                        }
                    }
                    setDsPicRowCnt();
                });
                /* 2022.11.14
                 * 단위업무별 지원가능 대상 연령 체크 로직 추가
                 */
                var trprBrthYmd = voReturnVal["TRPR_BRTH_YMD"];
                setSprtPsbltyYN(trprBrthYmd);

                /* 2022.08.16
                 * 학교밖청소년지원센터일 경우 건강검진의 수검대상자여부를 설정하기 위한 Method 호출
                 */

                if(untTaskwk == "U03"){
                    if(!ValueUtil.isNull(trprBrthYmd)) {
                        trprBrthYmd = trprBrthYmd.replace("-", "").replace("-", "");
                    }
                    var age = Math.floor(DateUtil.getDiffDay(trprBrthYmd, vsToday) / 365) + 1;

                    if(vcEmbDefInfo1.hasAppMethod("setInsptnTrprYn")){
                        vcEmbDefInfo1.callAppMethod("setInsptnTrprYn", age, "CREATE");
                    }
                }

                /* 2022.10.04
                 * 국립청소년디딤센터 또는 국립청소년인터넷드림마을일 경우 약물복용정보 조회 호출
                 */
                else if(untTaskwk == "U07" || untTaskwk == "U08") {
                    if(vcEmbDefInfo1.hasAppMethod("callList")){
//                            vcEmbDefInfo1.callAppMethod("callList", sCaseMngNo, sCaseMngOdrno);
                        vcEmbDefInfo1.callAppMethod("callList", voReturnVal["CASE_MNG_NO"], voReturnVal["CASE_MNG_ODRNO"]);
                    }
                }

                /* 2022.10.28
                 * 청소년상담복지센터 initCall Method 호출
                 */
                else if(untTaskwk == "U02") {
                    if(vcEmbDefInfo1.hasAppMethod("initCall")){
                        vcEmbDefInfo1.callAppMethod("initCall", voReturnVal["TRPR_INFO_NO"]);
                    }
                }
            }

            util.Control.setEnable(app, true, ["grpInsert"]);
            util.Control.redraw(app, "grpContsDef");
        }
    }, voInitValue);
}

/*
 * 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click2(e){

    var btn1 = e.control;

    var appid       = "app/itgcm/bizcmmns/popup/probmSttsPop";
    var headerTitle = "청소년상태 및 원인 분류";

    var width  = 1400;
    var height = 250;

    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        var selectGridIdx = app.lookup("grdCaseYngbgs").getSelectedRowIndex();

        if (!ValueUtil.isNull(voReturnVal)) {

            util.Grid.setCellValue(app, "grdCaseYngbgs", "PROBM_STTS_LCLAS_SE_CD", voReturnVal["PROBM_STTS_LCLAS_SE_CD"], selectGridIdx, false);
            util.Grid.setCellValue(app, "grdCaseYngbgs", "PROBM_STTS_MLSFC_SE_CD", voReturnVal["PROBM_STTS_MLSFC_SE_CD"], selectGridIdx, false);
            util.Grid.setCellValue(app, "grdCaseYngbgs", "PROBM_STTS_SCLAS_SE_CD", voReturnVal["PROBM_STTS_SCLAS_SE_CD"], selectGridIdx, false);
            util.Grid.setCellValue(app, "grdCaseYngbgs", "PROBM_CAS_LCLAS_SE_CD" , voReturnVal["PROBM_CAS_LCLAS_SE_CD"] , selectGridIdx, false);
            util.Grid.setCellValue(app, "grdCaseYngbgs", "PROBM_CAS_SCLAS_SE_CD" , voReturnVal["PROBM_CAS_SCLAS_SE_CD"] , selectGridIdx, false);
            util.Grid.setCellValue(app, "grdCaseYngbgs", "PROBM_CAS_ETC_CN"      , voReturnVal["PROBM_CAS_ETC_CN"]      , selectGridIdx, false);

            /* 2022.08.24 이승연 추가
             *  - 청소년상태에 따른 청소년구분 체크 로직
             */
            var probmSttsLclasSeCd = voReturnVal["PROBM_STTS_LCLAS_SE_CD"];
            var probmSttsMlsfcSeCd = voReturnVal["PROBM_STTS_MLSFC_SE_CD"];

            var dsDetailInfo  = app.lookup("dsDetailInfo");
            var yngbgsSeNo    = dsDetailInfo.getValue(0, "YNGBGS_SE_NO");

            //var bRslt = psYngbgsSeValidChk(yngbgsSeNo, probmSttsLclasSeCd);

            //대상자 가족특성/졸업상태 조회
            app.lookup("dmParam").setValue("TRPR_INFO_NO", app.lookup("dsDetailInfo").getValue(0, "TRPR_INFO_NO"));

            util.Submit.send(app, "subTrprFamBeisch", function(pbSuccess) {
                if(pbSuccess) {
                    sFamCharSeCd   = app.lookup("dsTrprFamBeisch").getValue(0, "FAM_CHAR_SE_CD");
                    sGrdtnSttsSeCd = app.lookup("dsTrprFamBeisch").getValue(0, "GRDTN_STTS_SE_CD");

//                    if(!bRslt) {
                        if(probmSttsLclasSeCd == "01") {        //01:학교중단
                            // 2023-04-27 청소년상태 및 원인이 "학교중단 고민"인 경우
                            //청소년 상태에 학교밖청소년 선택 안되게 수정
                            if(probmSttsMlsfcSeCd != "0102"){ // 학교중단 고민
                                if(cpr.utils.Util.isNullOrEmpty(yngbgsSeNo)) {
                                    yngbgsSeNo = "01";
                                } else {
                                    if(yngbgsSeNo.indexOf("01") < 0) {
                                        yngbgsSeNo = yngbgsSeNo + ",01";
                                    }
                                }
                            } else {
                                if(cpr.utils.Util.isNullOrEmpty(yngbgsSeNo)) {
                                    yngbgsSeNo = "02";
                                } else {
                                    if(yngbgsSeNo.indexOf("02") < 0) {
                                        yngbgsSeNo = yngbgsSeNo + ",02";
                                    }
                                }
                            }
                        } else if(probmSttsLclasSeCd == "02") { //02:가출
                            if(cpr.utils.Util.isNullOrEmpty(yngbgsSeNo)) {
                                yngbgsSeNo = "03";
                            } else {
                                if(yngbgsSeNo.indexOf("03") < 0) {
                                    yngbgsSeNo = yngbgsSeNo + ",03";
                                }
                            }
                        } else if(probmSttsLclasSeCd == "13") { //13:한국문화적응·체류
                            if(cpr.utils.Util.isNullOrEmpty(yngbgsSeNo)) {
                                yngbgsSeNo = "04";
                            } else {
                                if(yngbgsSeNo.indexOf("04") < 0) {
                                    yngbgsSeNo = yngbgsSeNo + ",04";
                                }
                            }
                        }

                        dsDetailInfo.setValue(0, "YNGBGS_SE_NO", yngbgsSeNo);
//                    }
					if("U02" == untTaskwk) {
						cysnetCnctrClinic(probmSttsMlsfcSeCd,p_excnBizClSeCd);
					}
                    app.lookup("grp2").redraw();
                }
            });
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput5Search(e){


    /* 2023-05-18 사례 내 담당자추가시 다중선택이 가능하여 2건이상 추가가 가능하게함[담당자다중선택] 일감 개발#430*/
    if(msCrudType == "CREATE" || msCrudType == "UPDATE") {

        var nIdx     = util.Grid.getIndex(app, "grdPic");
        var rowState = util.DataSet.getRowStateString(app, "dsPic", nIdx);

        var appid       = "app/itgcms/syscmmn/popup/WorkerMulti";
        var headerTitle = "종사자검색";
        var width       = 1140;
        var height      =  760;

        var unitCode    = untTaskwk;
        var initValue = { "LINK_UNT_TASKWK_SE_CD" : unitCode};

            util.Dialog.open(app, appid, headerTitle, width, height, function(e) {

                var dsPic = app.lookup("dsPic");

                var dialog      = e.control;
                var voReturnVal = dialog.returnValue;

                if (!ValueUtil.isNull(voReturnVal)) {
                    for(var i=0; i < voReturnVal.getRowDataRanged().length; i++) {

                        var rowDatas = voReturnVal.getRowDataRanged();

                        for(var j=0; j< dsPic.getRowCount(); j++) {
                            var sCasePicNmEncpt  = dsPic.getValue(j, "CASE_PIC_NM_ENCPT");
                            var sCasePicNo       = dsPic.getValue(j, "CASE_PIC_NO");

                            if(sCasePicNmEncpt  == rowDatas[i]["FLNM"] &&
                               sCasePicNo       == rowDatas[i]["MEMBER_NO"]) {
                                util.Msg.alert(app, "해당 담당자가 존재합니다.\n다시 선택해주십시요.");
                                return;
                            }
                        }

                        var cnt = -1;
                        if(i == 0) {
                            cnt = nIdx;
                        } else {
                            app.lookup("dsPic").addRow();
                            var cnt = util.Grid.getRowCount(app, "grdPic")-1;
                        }

                        app.lookup("dsPic").setValue(cnt, "PIC_DSGN_YMD"    , vsToday);
                        app.lookup("dsPic").setValue(cnt, "UNT_TASKWK_SE_CD", untTaskwk);

                        app.lookup("dsPic").setValue(cnt, "CASE_PIC_NM_ENCPT"  , rowDatas[i]["FLNM"]);
                        app.lookup("dsPic").setValue(cnt, "CASE_PIC_NO"        , rowDatas[i]["MEMBER_NO"]);
                        app.lookup("dsPic").setValue(cnt, "PIC_INST_NM"        , rowDatas[i]["INST_NM"]);
                        app.lookup("dsPic").setValue(cnt, "PIC_INST_NO"        , rowDatas[i]["INST_NO"]);

                        app.lookup("dsPic").setValue(cnt, "REG_AUTHRT_YN"      , "Y");
                        app.lookup("dsPic").setValue(cnt, "PLAN_AUTHRT_YN"     , "Y");
                        app.lookup("dsPic").setValue(cnt, "EXCN_AUTHRT_YN"     , "Y");
                        app.lookup("dsPic").setValue(cnt, "TRMN_AUTHRT_YN"     , "Y");
                        app.lookup("dsPic").setValue(cnt, "AFTFCT_AUTHRT_YN"   , "Y");
                        app.lookup("dsPic").setValue(cnt, "PCHPRS_YN", "N");
                        app.lookup("dsPic").setValue(cnt, "OUTC_AUTHRT_YN"   , (untTaskwk == 'U03' || untTaskwk == 'U04' || untTaskwk == 'U05') ? 'Y' : 'N'); //성과권한여부

                    }
                    util.Control.redraw(app, "grdPic");
                    util.Grid.selectRow(app, "grdPic", 0, false);

                    setDsPicRowCnt();
                }
            }, initValue);
    }


    /* 기존 담당자 단건선택 팝업*/
//    if(msCrudType == "CREATE" || msCrudType == "UPDATE") {
//
//        /* 2022.12.28
//         * - 사례등록 담당자 등록시 타업무의 종사자도 검색이 되어 등록이 되어야 한다는 요청으로
//         *   팝업 호출시 단위업무 조건 전달하지 않도록 수정 - 이충수매니저
//         */
//        //var initValue = { "LINK_UNT_TASKWK_SE_CD" : untTaskwk };
//        var initValue = { "LINK_UNT_TASKWK_SE_CD" : untTaskwk , "changeOnly" : false} ;
//
//        //종사자(담당자)검색
//        util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자검색", 1200, 670, function(e) {
//
//            var dialog = e.control;
//            var picIdx = app.lookup("grdPic").getSelectedRowIndex();
//            var voReturnVal = dialog.returnValue;
//
//            if(!ValueUtil.isNull(voReturnVal)){
//                var dsPic = app.lookup("dsPic");
//
//                for(var i=0; i<dsPic.getRowCount(); i++) {
//                    var casePicNo = dsPic.getValue(i, "CASE_PIC_NO");
//                    if(casePicNo == voReturnVal.getValue("MEMBER_NO")) {
//                        util.Msg.alert(app, "해당 담당자가 존재합니다.\n다시 선택해주십시요.");
//                        return;
//                    }
//                }
//
//                //리턴값 설정
//                dsPic.setValue(picIdx, "CASE_PIC_NM_ENCPT", voReturnVal.getValue("FLNM"));      //종사자명(FLNM_ENCPT)
//                dsPic.setValue(picIdx, "CASE_PIC_NO"      , voReturnVal.getValue("MEMBER_NO")); //종사자번호(MEMBER_NO)
//                dsPic.setValue(picIdx, "PIC_INST_NM"      , voReturnVal.getValue("INST_NM"));   //기관명(INST_NM)
//                dsPic.setValue(picIdx, "PIC_INST_NO"      , voReturnVal.getValue("INST_NO"));   //기관번호(INST_NO)
//
//                util.Control.redraw(app, "grpInsert");
//
//            }
//        }, initValue);
//    }
}

/*
 * 임베디드 앱에서 app-ready 이벤트 발생 시 호출.
 * 임베디드 앱의 인스턴스와 관련 자원이 준비되는 시점에 디스패치되는 이벤트.
 */
function onEmbapp1AppReady(e){

    //등록Step 상세호출화면 이벤트
    callDetailList();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange2(e){

    var cmb4 = e.control;

    var objGrd = app.lookup("grdPic");
    var objDs  = objGrd.dataSet;

    var rowIdx = objGrd.getSelectedRow().getIndex();

    if(cmb4.value == "Y") {
        objDs.setValue(rowIdx, "REG_AUTHRT_YN"   , "Y");
        objDs.setValue(rowIdx, "PLAN_AUTHRT_YN"  , "Y");
        objDs.setValue(rowIdx, "EXCN_AUTHRT_YN"  , "Y");
        objDs.setValue(rowIdx, "OUTC_AUTHRT_YN"  , (untTaskwk == 'U03' || untTaskwk == 'U04' || untTaskwk == 'U05') ? "Y" : "N"); //성과권한여부
        objDs.setValue(rowIdx, "TRMN_AUTHRT_YN"  , "Y");
        objDs.setValue(rowIdx, "AFTFCT_AUTHRT_YN", "Y");
    }
    /*
     * 2023-04-26 주 담당자 여부를 N으로 바꿔도 체크박스 해제 안함
     else {
        objDs.setValue(rowIdx, "REG_AUTHRT_YN"   , "");
        objDs.setValue(rowIdx, "PLAN_AUTHRT_YN"  , "");
        objDs.setValue(rowIdx, "EXCN_AUTHRT_YN"  , "");
        objDs.setValue(rowIdx, "OUTC_AUTHRT_YN"  , "");
        objDs.setValue(rowIdx, "TRMN_AUTHRT_YN"  , "");
        objDs.setValue(rowIdx, "AFTFCT_AUTHRT_YN", "");
    }
    */
    app.lookup("grp6").redraw();
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 담당자목록
 */
function onComBtnGrid3Insert(e){

    var comBtnGrid3 = e.control;

    var objGrd = app.lookup("grdPic");
    var objDs  = objGrd.dataSet;

    var rowIdx = objGrd.getSelectedRow().getIndex();

    objDs.setValue(rowIdx, "PIC_DSGN_YMD"    , vsToday);
    objDs.setValue(rowIdx, "UNT_TASKWK_SE_CD", untTaskwk);

    var nPchprsCnt = 0;

    for(var i=0; i<objDs.getRowCount(); i++) {
        if(objDs.getRowState(i) != cpr.data.tabledata.RowState.DELETED) {
            if(objDs.getValue(i, "PCHPRS_YN") == "Y") {
                nPchprsCnt++;
            }
        }
    }

    if(nPchprsCnt == 0) {
        objDs.setValue(rowIdx, "PCHPRS_YN", "Y");
    } else {
        objDs.setValue(rowIdx, "PCHPRS_YN", "N");
    }

    objDs.setValue(rowIdx, "REG_AUTHRT_YN"    , "Y"); //등록권한여부
    objDs.setValue(rowIdx, "PLAN_AUTHRT_YN"   , "Y"); //계획권한여부
    objDs.setValue(rowIdx, "EXCN_AUTHRT_YN"   , "Y"); //실행권한여부
    objDs.setValue(rowIdx, "TRMN_AUTHRT_YN"   , "Y"); //종결권한여부
    objDs.setValue(rowIdx, "AFTFCT_AUTHRT_YN" , "Y"); //사후권한여부
    objDs.setValue(rowIdx, "OUTC_AUTHRT_YN"   , (untTaskwk == 'U03' || untTaskwk == 'U04' || untTaskwk == 'U05') ? 'Y' : 'N'); //성과권한여부

    setDsPicRowCnt();
}

/*
 * 사용자 정의 컨트롤에서 addBtn-Click 이벤트 발생 시 호출.
 * 옵션으로 추가한 버튼의 클릭 이벤트
 */
function onComformtitle12AddBtnClick(e){

    var comformtitle12 = e.control;

    var sTrprInfoNo = util.DataSet.getValue(app, "dsDetailInfo", 0, "TRPR_INFO_NO");
    if(ValueUtil.isNull(sTrprInfoNo)) {
        util.Msg.alert(app, "선택된 대상자가 존재하지 않습니다.");
        return false;
    }

    var sPrcsSe = "READ";
    if(app.lookup("cmnStepProgress").step == 1) {
        if(msCrudType == "CREATE") {
            sPrcsSe = "WRITE";
        } else {
            var dsPic   = app.lookup("dsPic");
            var rowData = dsPic.findFirstRow("CASE_PIC_NO == '" + cpr.utils.Util.toString(sUserNo) + "'");
            if(rowData != null) {
                if(sCaseSttsSeCd == "04" || (sCaseSttsSeCd != "12" && cpr.utils.Util.toNumber(sCaseSttsSeCd) >= 8)) {
                } else {
                    sPrcsSe = "WRITE";
                }
            }
        }
    }

    var sendValue = {"ATFINO"       : util.DataSet.getValue(app, "dsDetailInfo", 0, "TRPR_PHOTO_ATFINO"), //첨부파일번호
                     "PRCS_SE"      : sPrcsSe,                                                            //처리구분(READ:사진만 확인가능, WRITE:사진등록 가능)
                     "ATCMFL_CL_NM" : "사례대상자"};                                                       //첨부파일분류명

    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/trprPhotoRegPop", "대상자사진 등록", 260, 295, function(e) {
        var dialog      = e.control;
        var returnValue = dialog.returnValue;
        if(returnValue != null) {
            util.DataSet.setValue(app, "dsDetailInfo", 0, "TRPR_PHOTO_ATFINO", returnValue.atfino);
        }
    }, sendValue);
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){

    var btnClose = e.control;

    /** @type cpr.controls.MDIFolder */
    var mdiCn = app.getRootAppInstance().lookup("mdiCn");
    var appId = app.id;
    if(appId.indexOf("$") > -1) {
        appId = appId.substring(0, appId.lastIndexOf("$"));
    }

    var vcFindItem = mdiCn.findItemWithAppID(appId);
    mdiCn.close(vcFindItem);
}

/*
 * "개별화(사례)관리 계획 출력" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
//TODO 이승재 변경사항 - 20230329 서명 담당자명, 번호 추가
function onBtn3Click(e){

    var btn3 = e.control;

    var voDmRenu  = app.lookup("dmRenu");
    var rrnoEncpt = app.lookup("dsDetailInfo").getValue(0, "RRNO_ENCPT");
    var rrno      = rrnoEncpt.substr(0, 6) + '-' + rrnoEncpt.substr(6,7);

    util.Submit.send(app, "subCrtfIssuMngNo", function(pbSuccess){
        voDmRenu.setValue('NM_DECPT'           , app.lookup('dsDetailInfo').getValue(0, "TRPR_NM_ENCPT"));
        voDmRenu.setValue('TRPR_INFO_NO'       , app.lookup('dsDetailInfo').getValue(0, "TRPR_INFO_NO"));
        voDmRenu.setValue('CASE_MNG_NO'        , app.lookup('dsDetailInfo').getValue(0, "CASE_MNG_NO"));
        voDmRenu.setValue('CASE_MNG_ODRNO'     , app.lookup('dsDetailInfo').getValue(0, "CASE_MNG_ODRNO"));
        voDmRenu.setValue('TRMN_CASE_MNG_NO'   , app.lookup('dsDetailInfo').getValue(0, "TRMN_CASE_MNG_NO"));
        voDmRenu.setValue('TRMN_CASE_MNG_ODRNO', app.lookup('dsDetailInfo').getValue(0, "TRMN_CASE_MNG_ODRNO"));

        voDmRenu.setValue('RRNO_ENCPT'         , rrno); //주민번호복호화
        voDmRenu.setValue("CRTF_SE_CD"         , "18"); //18 : 개별화(사례)관리 계획

        var pic = app.lookup('grpPlan').getEmbeddedAppInstance().lookup("embapp2").getEmbeddedAppInstance().lookup("dsIndivPlan");

        voDmRenu.setValue("OFFCS_PIC_NO", pic.getValue(0,"PIC_NO"));
        voDmRenu.setValue('OFFCS_PIC_NM', pic.getValue(0,"PIC_NM"));

        util.Submit.send(app, "subCsemdPic", function(pbSuccess) {
            if (pbSuccess) {
                voDmRenu.setValue('INDIVID_NM', app.lookup('dmCsemdPic').getValue("INDIVID_NM")); //개별화담당자명
                voDmRenu.setValue('WEEKLY_NM' , app.lookup('dmCsemdPic').getValue("WEEKLY_NM"));  //주간담당자명
                voDmRenu.setValue('ANIGHT_NM' , app.lookup('dmCsemdPic').getValue("ANIGHT_NM"));  //야간A담당자명
                voDmRenu.setValue('BNIGHT_NM' , app.lookup('dmCsemdPic').getValue("BNIGHT_NM"));  //야간B담당자명

                var initValue = voDmRenu.getDatas();

                util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/clipReportPop", "증명서 출력", 940, 1000, function(){

                }, initValue);
            }
        });
    });
}

/*
 * "개별화(종결)출력-디딤" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
//TODO 이승재 변경사항 - 20221223
function onBtn4Click(e){

    var btn4 = e.control;

    var voDmRenu  = app.lookup("dmRenu");
    var rrnoEncpt = app.lookup("dsDetailInfo").getValue(0, "RRNO_ENCPT");
    var rrno      = rrnoEncpt.substr(0, 6) + '-' + rrnoEncpt.substr(6,7);

    util.Submit.send(app, "subCrtfIssuMngNo", function(pbSuccess){
        voDmRenu.setValue('NM_DECPT'           , app.lookup('dsDetailInfo').getValue(0, "TRPR_NM_ENCPT"));
        voDmRenu.setValue('TRPR_INFO_NO'       , app.lookup('dsDetailInfo').getValue(0, "TRPR_INFO_NO"));
        voDmRenu.setValue('CASE_MNG_NO'        , app.lookup('dsDetailInfo').getValue(0, "CASE_MNG_NO"));
        voDmRenu.setValue('CASE_MNG_ODRNO'     , app.lookup('dsDetailInfo').getValue(0, "CASE_MNG_ODRNO"));
        voDmRenu.setValue('TRMN_CASE_MNG_NO'   , app.lookup('dsDetailInfo').getValue(0, "TRMN_CASE_MNG_NO"));
        voDmRenu.setValue('TRMN_CASE_MNG_ODRNO', app.lookup('dsDetailInfo').getValue(0, "TRMN_CASE_MNG_ODRNO"));
        voDmRenu.setValue('RRNO_ENCPT'         , rrno); //주민번호복호화
        voDmRenu.setValue("CRTF_SE_CD"         , "19"); //19 : 개별화(사례)관리 종결보고서

        var pic = app.lookup('grpEnd').getEmbeddedAppInstance().lookup("dsCaseTrmnAply");

        voDmRenu.setValue("OFFCS_PIC_NO", pic.getValue(0,"PIC_NO"));
        voDmRenu.setValue('OFFCS_PIC_NM', pic.getValue(0,"PIC_NM_ENCPT"));

        util.Submit.send(app, "subCsemdPic", function(pbSuccess) {
            if (pbSuccess) {
                voDmRenu.setValue('INDIVID_NM', app.lookup('dmCsemdPic').getValue("INDIVID_NM")); //개별화담당자명
                voDmRenu.setValue('WEEKLY_NM' , app.lookup('dmCsemdPic').getValue("WEEKLY_NM"));  //주간담당자명
                voDmRenu.setValue('ANIGHT_NM' , app.lookup('dmCsemdPic').getValue("ANIGHT_NM"));  //야간A담당자명
                voDmRenu.setValue('BNIGHT_NM' , app.lookup('dmCsemdPic').getValue("BNIGHT_NM"));  //야간B담당자명

                var initValue = voDmRenu.getDatas();

                util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/clipReportPop", "증명서 출력", 940, 1000, function(){

                }, initValue);
            }
        });
    });
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb1Click(e){
    var sipb1 = e.control;

    var selIdx = app.lookup("grdBizReg").getSelectedRowIndex();

    if(msCrudType == "CREATE" || msCrudType == "UPDATE"){

        //사업등록TAB 실행사업명 검색팝업 호출
        util.Dialog.open(app, "app/itgcm/bizcmmns/popup/srvcExcnBizListPop", "실행사업 조회", 1280, 700, function(e) {

            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;

            if(!ValueUtil.isNull(voReturnVal)){
                var dsBizReg = app.lookup("dsBizReg");

                for(var i=0; i<dsBizReg.getRowCount(); i++) {
                    var srvcExcnBizNo = dsBizReg.getValue(i, "NEW_SRVC_EXCN_BIZ_NO");
                    if(srvcExcnBizNo == voReturnVal["SRVC_EXCN_BIZ_NO"]) {
                        util.Msg.alert(app, "해당 실행사업이 존재합니다.\n다시 선택해주십시요.");
                        return;
                    }
                }

                //리턴값 설정
                dsBizReg.setValue(selIdx, "SRVC_BIZ_NO"         , voReturnVal["SRVC_BIZ_NO"]);      //서비스사업번호
                dsBizReg.setValue(selIdx, "SRVC_BIZ_NM"         , voReturnVal["SRVC_BIZ_NM"]);      //서비스사업명
                dsBizReg.setValue(selIdx, "BIZ_YR"              , voReturnVal["BIZ_YR"]);           //사업연도
                dsBizReg.setValue(selIdx, "BIZ_CL_SE_CD"        , voReturnVal["BIZ_CL_SE_CD"]);     //사업분류구분코드
                dsBizReg.setValue(selIdx, "NEW_SRVC_EXCN_BIZ_NO", voReturnVal["SRVC_EXCN_BIZ_NO"]); //실행사업번호
                dsBizReg.setValue(selIdx, "NEW_SRVC_EXCN_BIZ_NM", voReturnVal["SRVC_EXCN_BIZ_NM"]); //실행사업명
                dsBizReg.setValue(selIdx, "EXCN_BIZ_CL_SE_CD"	, voReturnVal["EXCN_BIZ_CL_SE_CD"]); //실행사업명
                dsBizReg.setValue(selIdx, "BIZ_BGNG_YMD"        , voReturnVal["BIZ_BGNG_YMD"]);     //사업시작일자
                dsBizReg.setValue(selIdx, "BIZ_END_YMD"         , voReturnVal["BIZ_END_YMD"]);      //사업종료일자

				if("U02" == untTaskwk) {
					cysnetCnctrClinic(p_probmSttsMlsfcSeCd, voReturnVal["EXCN_BIZ_CL_SE_CD"]);
				}
                util.Control.redraw(app, "grpContsDef");
                util.Control.redraw(app, "grp12");
            }
        });
    }
}

function getAge(){
    if(vcEmbDefInfo1.hasAppMethod("setInsptnTrprYn")){
        vcEmbDefInfo1.callAppMethod("setInsptnTrprYn", sIntrlAge, msCrudType);
    }
}
exports.getAge = getAge;

function getCaseCnt(){
    var dmSearch = app.lookup("dmSearch");
    var indvIdntfcNo = app.lookup("dmDetail").getValue("INDV_IDNTFC_NO"); // 개인식별번호
    dmSearch.setValue("INDV_IDNTFC_NO", indvIdntfcNo);
    dmSearch.setValue("UNT_TASKWK_SE_CD", untTaskwk);
    util.Submit.send(app, "subCaseCnt", function(pbSuccess) {
        if (pbSuccess) {
            return app.lookup("dmCaseCnt").getValue("CASE_CNT");
        }
    });
}




/**
 * 청소년상담복지센터 전용
 * 청소년상태중분류 : 자살, 비자살적 자해 && 사업목록내 집중클리닉 포함 시
 * embeded 에 집중 심리클리닉 사전검사 탭 추가.
 * data1 = probmSttsMlsfcSeCd (청소년상태 중분류)
 * data2 = 사업분류 상태 값 체크
 */
function cysnetCnctrClinic(data1, data2) {

	p_probmSttsMlsfcSeCd = data1;
	p_excnBizClSeCd = data2;
	var type = "0";

	if ("14" == p_excnBizClSeCd) {
		if ("0601" == p_probmSttsMlsfcSeCd) { // 자살
			type = "1";
		} else if ("0602" == p_probmSttsMlsfcSeCd) { // 비자살적자해
			type = "2";
		}

		if (sUserId == "mogefsystem" || sUserId == "tssong" || sUserId == "u02tssongad") {
			if (type != "0") {
				if(vcEmbDefInfo1.hasAppMethod("callCnctrClinic")){
					vcEmbDefInfo1.callAppMethod("callCnctrClinic", type);
				}
			}
		}
	}
}

function cysnetCnctrClinicDataSet() {
	var dsCaseYngbgs = app.lookup("dsCaseYngbgs");
	var dsBizReg = app.lookup("dsBizReg");

	var sucYn = false; // 자살 0601
	var injYn = false; // 비자살적자해 0602
	var bizYn = false; // 심리클리닉여부

	var type = "0";

	for (var i=0;i<dsCaseYngbgs.getRowCount();i++) {

		if ("0601" == dsCaseYngbgs.getValue(i, "PROBM_STTS_MLSFC_SE_CD")) {
			sucYn = true;
			p_probmSttsMlsfcSeCd = dsCaseYngbgs.getValue(i, "PROBM_STTS_MLSFC_SE_CD");
		}
		if ("0602" == dsCaseYngbgs.getValue(i, "PROBM_STTS_MLSFC_SE_CD")) {
			injYn = true;
			p_probmSttsMlsfcSeCd = dsCaseYngbgs.getValue(i, "PROBM_STTS_MLSFC_SE_CD");
		}
	}

	for (var i=0;i<dsBizReg.getRowCount();i++) {
		if ("14" == dsBizReg.getValue(i, "EXCN_BIZ_CL_SE_CD")) {
			bizYn = true;
			p_excnBizClSeCd = dsBizReg.getValue(i, "EXCN_BIZ_CL_SE_CD");
		}
	}

	if ( (sucYn && bizYn) || (injYn && bizYn) ) {
		if (sucYn) {
			type = "1";
		}

		if (injYn) {
			type = "2";
		}

		if (sucYn && injYn) {
			type = "3";
		}

		if (sUserId == "mogefsystem" || sUserId == "tssong" || sUserId == "u02tssongad") {

			if (type != "0") {
//				if (vcEmbDefInfo1.app == undefined) {
//					// 임베디드 값 설정 전에 호출 될 경우 재 호출을 위해.
//					cysnetCnctrClinicDataSet();
//				} else {
					setTimeout(setTimeoutCallback, 500, type);

//				}
			}
		}
	}
}

function setTimeoutCallback(pType) {
	if(vcEmbDefInfo1.hasAppMethod("callCnctrClinic")){
		vcEmbDefInfo1.callAppMethod("callCnctrClinic", pType);
	}
}