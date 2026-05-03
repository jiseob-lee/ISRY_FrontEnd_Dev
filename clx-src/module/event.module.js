/************************************************
 * event.module.js
 * Created at 2022. 12. 16 오후 4:56:54.
 *
 * @author You Minsang
 ************************************************/

//TODO 개발시점에서 다이얼로그 크기를 계산하기 위한 모듈
var DialoLoadTask = {
    
    load: function() {
        var that = this;
        
        cpr.events.EventBus.INSTANCE.addFilter("load", function(e) {
            if (e.control instanceof cpr.core.AppInstance) {
                /** @type cpr.core.AppInstance */
                var voAppIns = e.control;
                if (!ValueUtil.isNull(voAppIns.getHost()) && voAppIns.app.isPopup === true) {
                    var height = 0;
                    var ctrlCnt = 0;
                    var container = voAppIns.getContainer();
                    /**@type cpr.controls.layouts.VerticalLayout*/
                    var layout = container.getLayout();
                    
                    cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                        container.getChildren().forEach(function(each) {
                            
                            if (each.isFloated() || !each.visible) return false;
                            var grpHeight = each.getActualRect().height;
                            height += grpHeight;
                            ctrlCnt++;
                        });
                        
                        if (ctrlCnt > 1) {
                            height += (layout.spacing * (ctrlCnt - 1));
                        }
                        height += layout.topMargin;
                        height += layout.bottomMargin;
                        height += 5;
                        //console.log("Dialog Height : " + height);
                    });
                }
            }
        });
    }
}

/* 라디오 버튼 이벤트 필터
 * 2023-01-13 YouMinsang
 * 여성가족부 요청에 따라
 * 필수 값이 아닌 라디오 버튼 더블 클릭시 선택을 취소하는 기능 적용
 */
var RadioButtonTask = {
    
    load: function() {
        var that = this;
        
        // 라디오 버튼 더블클릭시 필수값이 아니면 clearSelection
        cpr.events.EventBus.INSTANCE.addFilter("dblclick", function(e) {
            if (e.control instanceof cpr.controls.RadioButton) {
                /** @type cpr.controls.RadioButton */
                var vcRadioBtn = e.control;
                
                if (vcRadioBtn.readOnly || !vcRadioBtn.enabled || vcRadioBtn.userAttr("required") == "Y") return;
                
                var vcInnerSearchBox = vcRadioBtn.findParent(function(pctrl) {
                    if (pctrl instanceof cpr.controls.Container) {
                        if(pctrl.style.hasClass("search-box")) return true;                       
                    } else if(pctrl instanceof cpr.controls.Grid) {
                        return true;
                    }
                    return false;
                });
                
                if(!vcInnerSearchBox) vcRadioBtn.clearSelection(); 
            }
        });
    }
}

/* 콤보박스 이벤트 필터
 * 2023-01-20 YouMinsang
 * 여성가족부 요청에 따라
 * 조회조건이 아니고 필수 값이 아닌 콤보박스에서 ESC 키 클릭시 선택을 취소하는 기능 적용
 * 그리드 내부에서도 제외처리
 */
var ComboBoxTask = {
    
    load: function() {
        var that = this;
        
        cpr.events.EventBus.INSTANCE.addFilter("keyup", function(e) {
            
            if (e.keyCode != cpr.events.KeyCode.ESC) return;
            
            if (e.control instanceof cpr.controls.ComboBox) {
                /** @type cpr.controls.ComboBox */
                var vcCmb = e.control;
                if (vcCmb.readOnly || !vcCmb.enabled || vcCmb.userAttr("required") == "Y") return;
                
                var vcInnerSearchBox = vcCmb.findParent(function(pctrl) {
                    if (pctrl instanceof cpr.controls.Container) {
                        if(pctrl.style.hasClass("search-box")) return true;                       
                    } else if(pctrl instanceof cpr.controls.Grid) {
                        return true;
                    }
                    return false;
                });
               
                if(!vcInnerSearchBox) vcCmb.clearSelection();                
            }
        });
    }
}

ComboBoxTask.load();
RadioButtonTask.load();
DialoLoadTask.load();